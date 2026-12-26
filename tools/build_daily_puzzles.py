"""Chess positions for the daily puzzle. Run (needs python-chess and a Stockfish binary):

    pip install chess
    python3 tools/build_daily_puzzles.py data/daily-puzzles.json --count 400 --engine /usr/games/stockfish

How the puzzles are found: Stockfish plays itself from varied openings, slipping
up now and then. After each slip the generator looks for a reply that wins:
mate in up to 4, a material gain of two points or more, or (an "advantage" puzzle)
a forced line that leaves a winning position. Grabbing a loose piece
or taking a bigger piece with a smaller one is too easy, so those are skipped. A position is kept only if the winning
idea is the one clear move at every step (the second best is far worse), so the
solver is never marked wrong for a move that also wins. The opponent's replies
are Stockfish's best defence. Every kept line is checked again at a higher depth.

The output is append-only like the question bank: existing puzzles keep their
place (the day's puzzle comes from its position in the list), and new runs add
to the end. Pass --append to add to an existing file.
"""

import argparse
import json
import multiprocessing as mp
import random
import sys

import chess
import chess.engine

VALUES = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
SCAN_DEPTH = 11
PLAY_DEPTH = 7
CHECK_DEPTH = 16
GAP = 250  # centipawns between the winning move and the next best
MATE = 100000


def material(board: chess.Board, color: bool) -> int:
    return sum(VALUES[p.piece_type] * (1 if p.color == color else -1) for p in board.piece_map().values())


def score_of(info, pov) -> int:
    return info["score"].pov(pov).score(mate_score=MATE)


def analyse(engine, board, depth, multipv):
    infos = engine.analyse(board, chess.engine.Limit(depth=depth), multipv=multipv)
    return [i for i in infos if "pv" in i]


def unique_best(engine, board, depth):
    """The best move if it clearly beats every other move, else None. Returns (move, score)."""
    infos = analyse(engine, board, depth, 2)
    if not infos:
        return None, 0
    best = score_of(infos[0], board.turn)
    if len(infos) == 1:
        return infos[0]["pv"][0], best
    second = score_of(infos[1], board.turn)
    if best >= MATE - 100:  # a mate: no other move may mate too
        return (None, best) if second >= MATE - 100 else (infos[0]["pv"][0], best)
    if best - second < GAP:
        return None, best
    return infos[0]["pv"][0], best


def build_line(engine, board, depth, max_moves=4):
    """The puzzle's moves from `board` (solver to move), or None if it isn't clean."""
    solver = board.turn
    start_mat = material(board, solver)

    def finish(b, line, score):
        """The forced part is over (the next move isn't the only good one): end on the solver's last move."""
        if not line or (score is not None and (score >= MATE - 100 or score < 300)):
            return None
        kind = "material" if material(b, solver) - start_mat >= 2 else "advantage"
        return line[:-1], kind, len(line) // 2

    b = board.copy()
    line = []
    for step in range(max_moves):
        mv, score = unique_best(engine, b, depth)
        if mv is None:
            # Last step of a mate: any mating move is accepted by the game, so allow several.
            if line and b.turn == solver:
                infos = analyse(engine, b, depth, 1)
                if infos and score_of(infos[0], solver) >= MATE - 1:
                    mv = infos[0]["pv"][0]
                    b.push(mv)
                    line.append(mv.uci())
                    return line, "mate", step + 1
            return finish(b, line, score)
        if score < 200:
            return None
        b.push(mv)
        line.append(mv.uci())
        if b.is_checkmate():
            return line, "mate", step + 1
        if b.is_game_over():
            return None
        # The opponent's best reply.
        infos = analyse(engine, b, depth, 1)
        if not infos:
            return None
        reply = infos[0]["pv"][0]
        winning_mate = score >= MATE - 100
        # A material puzzle ends once the gain is banked: after the reply we're 2+ points up on
        # the start, unless the next move is another forced capture or check.
        b2 = b.copy()
        b2.push(reply)
        if not winning_mate and material(b2, solver) - start_mat >= 2:
            nxt, _ = unique_best(engine, b2, depth)
            if nxt is None or not (b2.is_capture(nxt) or b2.gives_check(nxt)):
                return line, "material", step + 1
        b.push(reply)
        line.append(reply.uci())
    return finish(b, line, None)


def too_easy(board, line):
    """Grabbing a loose piece, or taking a bigger piece with a smaller one, isn't a puzzle."""
    first = chess.Move.from_uci(line[0])
    taken = board.piece_at(first.to_square)
    if not taken:
        return False
    if VALUES[taken.piece_type] - VALUES[board.piece_at(first.from_square).piece_type] >= 2:
        return True
    return len(line) == 1 and not board.is_attacked_by(not board.turn, first.to_square)


def play_game(engine, rng):
    board = chess.Board()
    # A varied opening: a few random moves among the engine's top choices.
    for _ in range(rng.randint(4, 10)):
        infos = analyse(engine, board, 8, 4)
        if not infos:
            return
        board.push(rng.choice(infos)["pv"][0])
        if board.is_game_over():
            return
    while not board.is_game_over() and board.ply() < 160:
        # Ordinary moves come from a quick search; only a slip gets a deeper look.
        infos = analyse(engine, board, PLAY_DEPTH, 3)
        if not infos:
            return
        level = score_of(infos[0], board.turn)
        if abs(level) > 1500:
            return  # decided; puzzles from here are rarely interesting
        # Usually the best move, sometimes the second or third, and now and then a slip: the move a
        # shallow search likes, which loses to a tactic it can't see. Those make the best puzzles.
        r = rng.random()
        if r < 0.3 and board.ply() >= 14 and abs(level) <= 500:
            # Any move a shallow search thinks is about as good as its best.
            shallow = analyse(engine, board, rng.choice([1, 2, 3]), 8)
            if not shallow:
                return
            top = score_of(shallow[0], board.turn)
            plausible = [i["pv"][0] for i in shallow if score_of(i, board.turn) >= top - 60]
            board.push(rng.choice(plausible))
            after = analyse(engine, board, SCAN_DEPTH, 1)
            # The slip swung it to winning for the other side: a puzzle, maybe.
            if after:
                now = score_of(after[0], board.turn)
                if now >= 250 and now + level >= 300:
                    yield board.copy(), level
            continue
        if r < 0.45 and len(infos) > 1:
            board.push(rng.choice(infos[1:])["pv"][0])
        else:
            board.push(infos[0]["pv"][0])


def worker(args):
    seed, want, engine_path = args
    rng = random.Random(seed)
    engine = chess.engine.SimpleEngine.popen_uci(engine_path)
    engine.configure({"Threads": 1, "Hash": 32})
    found = []
    seen = set()
    try:
        while len(found) < want:
            for pos, before in play_game(engine, rng):
                key = pos.board_fen()
                if key in seen:
                    continue
                seen.add(key)
                got = build_line(engine, pos, SCAN_DEPTH)
                if not got:
                    continue
                again = build_line(engine, pos, CHECK_DEPTH)
                if not again or again[0] != got[0]:
                    continue
                line, kind, n = got
                if kind != "mate" and too_easy(pos, line):
                    continue
                found.append({"fen": pos.fen(), "moves": line, "kind": kind, "length": n})
                print(f"[{seed}] {len(found)}/{want} {kind} {n} {pos.fen()} {' '.join(line)}", file=sys.stderr, flush=True)
                if len(found) >= want:
                    break
    finally:
        engine.quit()
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--count", type=int, default=400)
    ap.add_argument("--engine", default="stockfish")
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--seed", type=int, default=2026)
    ap.add_argument("--append", action="store_true")
    a = ap.parse_args()
    existing = []
    if a.append:
        with open(a.out) as f:
            existing = json.load(f)["puzzles"]
    per = -(-a.count // a.jobs)
    with mp.Pool(a.jobs) as pool:
        batches = pool.map(worker, [(a.seed * 100 + i, per, a.engine) for i in range(a.jobs)])
    fens = {p["fen"].split(" ")[0] for p in existing}
    new = []
    for p in (p for b in batches for p in b):
        if p["fen"].split(" ")[0] in fens:
            continue
        fens.add(p["fen"].split(" ")[0])
        new.append(p)
    # Mix the kinds and lengths so the days vary.
    random.Random(a.seed).shuffle(new)
    puzzles = existing + new[: a.count]
    with open(a.out, "w") as f:
        json.dump({"note": "Built by tools/build_daily_puzzles.py. Append only: the day's puzzle is its index.", "puzzles": puzzles}, f, indent=0)
        f.write("\n")
    print(f"{len(puzzles)} puzzles ({len(new[: a.count])} new)", file=sys.stderr)


if __name__ == "__main__":
    main()
