"""The daily puzzle's trivia questions, one id per day. Run:

    python3 tools/build_daily_questions.py data/daily-questions.json

Day N asks the Nth id. The list is append-only: a run keeps every id already in the
file, in place, and only adds new days at the end, so a day that's been played never
changes when questions are added to the bank. Only verified general questions (not
club ones) are used, because everyone gets the same question. Roughly 1 in 5 days is
easy, 2 in 5 medium and 2 in 5 hard, with no topic two days running.
"""

import json
import random
import sys

DAYS = 730  # two years ahead
MIX = ["easy", "medium", "medium", "hard", "hard"]


def main(out: str) -> None:
    with open("data/questions.json") as f:
        bank = [q for q in json.load(f)["questions"] if not q["club"] and q["verified"]]
    try:
        with open(out) as f:
            ids = json.load(f)["ids"]
    except FileNotFoundError:
        ids = []
    used = set(ids)
    rng = random.Random(f"daily-{len(ids)}")
    pools = {d: [q for q in bank if q["difficulty"] == d and q["id"] not in used] for d in set(MIX)}
    for pool in pools.values():
        rng.shuffle(pool)
    by_id = {q["id"]: q for q in bank}
    last_topic = by_id[ids[-1]]["topic"] if ids and ids[-1] in by_id else None
    while len(ids) < DAYS:
        pool = pools[MIX[len(ids) % len(MIX)]] or [q for p in pools.values() for q in p]
        if not pool:
            break
        pick = next((q for q in pool if q["topic"] != last_topic), pool[0])
        for p in pools.values():
            if pick in p:
                p.remove(pick)
        ids.append(pick["id"])
        last_topic = pick["topic"]
    with open(out, "w") as f:
        json.dump({"note": "Built by tools/build_daily_questions.py. Append only: day N asks the Nth id.", "ids": ids}, f, indent=0)
        f.write("\n")
    print(f"{len(ids)} days", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1])
