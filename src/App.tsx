import { useCallback, useEffect, useRef, useState } from "react";
import { GameScreen } from "./components/GameScreen";
import { SetupScreen } from "./components/SetupScreen";
import { AchievementsHead, GAME_NAME, HistoryScreen, MainMenu, PauseMenu, PlayMenu, ScoresScreen, type AchievementsTab } from "./components/Menus";
import { BOT_LEVEL, loadScores, recordGame } from "./game/scores";
import { awardBadges, awardSeasonBadges, type NewBadge } from "./game/badges";
import { BadgeToast, CabinetScreen } from "./components/Cabinet";
import { botList, loadBots } from "./game/bots";
import { loadTriviaRating, saveTriviaRating, updateTriviaRating } from "./game/triviaElo";
import { loadChessRating, saveChessRating, updateChessRating } from "./game/chessElo";
import { entryFor, recordHistory, resultText, usedAssist, type MatchStats } from "./game/history";
import { saveReplay, type SavedReplay } from "./game/replay";
import { ReplayScreen } from "./components/ReplayScreen";
import { seasonResult, type SetupChoice } from "./game/match";
import type { GameState } from "./game/types";
import { clearMatch, loadMatch, matchLabel, type SavedMatch } from "./game/savedMatch";
import { RulesScreen } from "./components/HowToPlay";
import { DailyScreen } from "./components/DailyScreen";
import { SeasonScreen } from "./components/SeasonScreen";
import { applyResult, honourOf, loadSeason, saveSeason } from "./game/season";
import { SettingsPanel } from "./components/SettingsPanel";
import { OnlineLobby, OnlineMatch } from "./components/OnlineScreen";
import { loadGames, onlineAvailable, takeLink, updateGame, type MyGame } from "./online/client";
import { FeedbackSheet, type FeedbackContext } from "./components/FeedbackSheet";
import { BringSavesSheet, MOVED_TO, MovedSheet, takeMoveCode } from "./components/MoveSheets";
import type { Color } from "./game/types";
import { getStyle } from "./theme/themes";
import { loadStyleFonts } from "./theme/fonts";
import { loadSettings, saveSettings, type Settings } from "./settings/settings";
import { isAudioUnlocked, setCrowdVolume, setDucked, setMusicVolume, setSfxVolume, unlockAudio } from "./audio/engine";
import { MENU_TRACK, music } from "./audio/music";
import { crowdReact, startCrowd, stopCrowd } from "./audio/crowd";
import { playSfx, type SfxName } from "./audio/sfx";

/** A match from the address the app was opened with: an invite (?join=...) or a notification (?open=...). Read once. */
const LINK = takeLink();
/** A code for bringing saves from the game's old address (?move=...). Read once. */
const MOVE_CODE = takeMoveCode();
const OPEN = LINK.open ? loadGames().find((g) => g.id === LINK.open) ?? null : null;

/** Vibration patterns (ms) for the moments that matter. */
const BUZZ: Partial<Record<SfxName, number | number[]>> = { capture: 25, bigCapture: [25, 30, 40], check: [20, 40, 20], wrong: 90, correct: 15, fulltime: [60, 60, 120], redCard: [30, 40, 30] };

export function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [open, setOpen] = useState(false);
  /** A match id from an invite link the app was opened with. */
  const [joinId, setJoinId] = useState<string | null>(LINK.join);
  const [screen, setScreen] = useState<"menu" | "play" | "setup" | "season" | "game" | "achievements" | "rules" | "daily" | "replay" | "online" | "online-game">(() => (OPEN ? "online-game" : joinId ? "online" : LINK.open ? "online" : "menu"));
  /** The online match on screen. */
  const [onlineGame, setOnlineGame] = useState<MyGame | null>(OPEN);
  // A notification tapped while the game is already open: go to that match.
  useEffect(() => {
    const sw = "serviceWorker" in navigator ? navigator.serviceWorker : null;
    if (!sw) return;
    const onMsg = (e: MessageEvent) => {
      const id = (e.data as { open?: unknown } | null)?.open;
      const g = typeof id === "string" ? loadGames().find((x) => x.id === id) : undefined;
      if (!g) return;
      setOnlineGame(g); setOnlineLive(false); setPaused(false); setScreen("online-game");
    };
    sw.addEventListener("message", onMsg);
    return () => sw.removeEventListener("message", onMsg);
  }, []);
  /** The online match has kicked off (before that, its screen is the invite link, a menu screen). */
  const [onlineLive, setOnlineLive] = useState(false);
  /** The replay being watched, and the screen to go back to. */
  const [replay, setReplay] = useState<{ r: SavedReplay; back: () => void } | null>(null);
  /** The match that just finished (its Game history date), for "Watch the replay". */
  const lastReplay = useRef<SavedReplay | null>(null);
  const [tab, setTab] = useState<AchievementsTab>("cabinet");
  const [mode, setMode] = useState<"bot" | "local">("bot");
  const [setup, setSetup] = useState<SetupChoice | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const [paused, setPaused] = useState(false);
  /** Send feedback is open (on top of whatever else is). */
  const [feedback, setFeedback] = useState<FeedbackContext | null>(null);
  const canFeedback = onlineAvailable();
  /** The copy at the game's old address asks you to move (see MoveSheets). */
  const [moved, setMoved] = useState(!!MOVED_TO);
  /** Bring my saves is open, with the code from the address if there was one. */
  const [bring, setBring] = useState<string | null | undefined>(MOVE_CODE ?? undefined);
  /** A match saved before the page was reloaded, offered on the main menu. */
  const [saved, setSaved] = useState<SavedMatch | null>(() => loadMatch());
  const [resume, setResume] = useState<SavedMatch | undefined>(undefined);
  const [newBadges, setNewBadges] = useState<NewBadge[]>([]);
  const [audioReady, setAudioReady] = useState(isAudioUnlocked());
  const style = getStyle(settings.style);

  // Browsers block audio until the first tap or key press.
  useEffect(() => {
    const unlock = () => { unlockAudio(); setAudioReady(true); };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => { saveSettings(settings); }, [settings]);
  useEffect(() => { setSfxVolume(settings.sfxOn ? settings.sfxVolume : 0); }, [settings.sfxOn, settings.sfxVolume]);
  useEffect(() => { setMusicVolume(settings.musicVolume); }, [settings.musicVolume]);
  useEffect(() => { setCrowdVolume(settings.sfxOn ? settings.crowdVolume : 0); }, [settings.sfxOn, settings.crowdVolume]);

  // The walk-out anthem plays on the menus; the match track plays in a match.
  const matchTrack = settings.musicTrack === "match" ? style.music : settings.musicTrack;
  const inMatch = screen === "game" || (screen === "online-game" && onlineLive);
  const track = !inMatch && settings.menuMusic ? MENU_TRACK : matchTrack;
  useEffect(() => {
    if (!audioReady) return;
    if (settings.musicOn) music.play(track);
    else music.stop();
  }, [audioReady, settings.musicOn, track]);

  // The crowd is only there during a match, and goes quiet on the pause menu.
  const crowdOn = audioReady && inMatch && settings.sfxOn && settings.crowdOn && !paused && !open;
  useEffect(() => {
    if (crowdOn) startCrowd();
    else stopCrowd();
  }, [crowdOn]);
  useEffect(() => () => stopCrowd(), []);
  useEffect(() => { if (!inMatch) setDucked(false); }, [inMatch]);

  // A soft click on menu buttons (the board has its own sounds).
  const sfxOn = settings.sfxOn;
  const voice = style.voice;
  useEffect(() => {
    if (inMatch || !sfxOn) return;
    const click = (e: MouseEvent) => {
      const b = (e.target as Element | null)?.closest?.("button, [role=button], summary");
      if (b && !(b as HTMLButtonElement).disabled && !b.closest(".sound-grid")) playSfx("tap", voice);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [inMatch, sfxOn, voice]);

  useEffect(() => {
    loadStyleFonts(style.id);
    document.documentElement.dataset.style = style.id;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", style.chrome);
  }, [style]);

  const pause = useCallback(() => setPaused(true), []);
  const start = (s: SetupChoice) => { clearMatch(); setSaved(null); setResume(undefined); setSetup(s); setGameKey((k) => k + 1); setPaused(false); setScreen("game"); };
  /** Leaving a match: season games go back to the season, the rest to the main menu. */
  const leave = () => { setSaved(loadMatch()); setScreen(setup?.season ? "season" : "menu"); };
  const play = useCallback((s: SfxName) => {
    if (settings.sfxOn) { playSfx(s, style.voice); crowdReact(s); }
    // A little buzz on phones that support it (Android), unless motion is turned down.
    const buzz = settings.reduceMotion ? undefined : BUZZ[s];
    if (buzz) try { navigator.vibrate?.(buzz); } catch { /* not supported */ }
  }, [settings.sfxOn, settings.reduceMotion, style.voice]);

  return (
    <div className={`app${screen === "menu" ? " app-menu" : inMatch ? " app-game" : ""}`}>
      {/* No header during a match: the game fills the screen, and its Menu button pauses (Settings are in there). */}
      {screen !== "menu" && !inMatch && <header className="appbar">
        <button type="button" className="title" onClick={() => setScreen("menu")}>{GAME_NAME}</button>
        <button type="button" className="gear" aria-label="Settings" onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
        </button>
      </header>}
      {!inMatch && <p className="tap-note" style={{ visibility: audioReady ? "hidden" : "visible" }}>Tap anywhere to turn on sound</p>}
      {screen === "menu" && <MainMenu
        resume={saved ? { label: matchLabel(saved), onResume: () => { setSetup(saved.setup); setResume(saved); setGameKey((k) => k + 1); setPaused(true); setScreen("game"); } } : undefined}
        onPlay={() => setScreen("play")} onAchievements={() => setScreen("achievements")} onScores={() => { setTab("scores"); setScreen("achievements"); }} onSettings={() => setOpen(true)} />}
      {screen === "play" && <PlayMenu onPick={(m) => { setMode(m); setScreen("setup"); }} onSeason={() => setScreen("season")} onDaily={() => setScreen("daily")} onOnline={() => setScreen("online")} onRules={() => setScreen("rules")} onBack={() => setScreen("menu")} />}
      {screen === "setup" && <SetupScreen mode={mode} onBack={() => setScreen("play")} onStart={start} />}
      {screen === "season" && <SeasonScreen onBack={() => setScreen("play")} onStart={start} />}
      {screen === "achievements" && (() => {
        const back = () => setScreen("menu");
        const head = <AchievementsHead tab={tab} onTab={setTab} onBack={back} />;
        if (tab === "scores") return <ScoresScreen onBack={back} head={head} />;
        if (tab === "history") return <HistoryScreen onBack={back} head={head} onReplay={(r) => { setReplay({ r, back: () => setScreen("achievements") }); setScreen("replay"); }} />;
        return <CabinetScreen onBack={back} head={head} />;
      })()}
      {screen === "daily" && <DailyScreen styleId={style.id} play={play} onBack={() => setScreen("play")} />}
      {screen === "rules" && <RulesScreen onBack={() => setScreen("play")} />}
      {screen === "online" && <OnlineLobby key={joinId ?? "lobby"} joinId={joinId} onBack={() => { setJoinId(null); setScreen(joinId ? "menu" : "play"); }}
        onOpen={(g) => { setJoinId(null); setOnlineGame(g); setOnlineLive(false); setPaused(false); setScreen("online-game"); }} />}
      {screen === "online-game" && onlineGame && (
        <OnlineMatch key={onlineGame.id} entry={onlineGame} style={style} play={play} view={settings.passAndPlayView} motion={!settings.reduceMotion} commentary={settings.commentary}
          onPause={pause} onExit={() => setScreen("online")} onLive={setOnlineLive}
          onOpen={(g) => { setOnlineGame(g); setOnlineLive(false); setPaused(false); }}
          onReplay={() => { const r = lastReplay.current; if (r) { setReplay({ r, back: () => setScreen("online") }); setScreen("replay"); } }}
          onFinish={(g: GameState, stats: MatchStats, you: Color) => {
            // Online results go in Game history (with the replay), and count for your badges and trivia rating,
            // once per match on this phone. The chess rating, high score and cups are for games against the bots
            // (they need the opponent's rating).
            if (loadGames().find((x) => x.id === onlineGame.id)?.recorded) return;
            const entry = entryFor(g, stats, BOT_LEVEL, new Date(), you);
            if (!entry) return;
            updateGame(onlineGame.id, { recorded: true, over: true, stats: undefined });
            recordHistory(entry);
            const r: SavedReplay | null = g.replay?.length ? { at: entry.at, names: entry.names, you, chess960: entry.chess960, result: resultText(entry), frames: g.replay } : null;
            if (r) saveReplay(r);
            lastReplay.current = r;
            if (stats.answers[you].length) saveTriviaRating(updateTriviaRating(loadTriviaRating(), stats.answers[you]));
            const won = awardBadges({ game: g, stats, human: you });
            if (won.length) { setNewBadges(won); setTimeout(() => play("badge"), 2600); }
          }} />
      )}
      {screen === "replay" && replay && <ReplayScreen key={replay.r.at} replay={replay.r} styleId={style.id} play={play} onBack={replay.back} />}
      {screen === "game" && setup && (
        <GameScreen key={gameKey} resume={resume} style={style} play={play} setup={setup} view={settings.passAndPlayView} motion={!settings.reduceMotion} commentary={settings.commentary} paused={paused || open}
          onPause={pause} onExit={leave}
          onReplay={() => { const r = lastReplay.current; if (r) { setReplay({ r, back: leave }); setScreen("replay"); } }} exitLabel={setup.season ? "Back to the season" : undefined}
          onFinish={async (g: GameState, stats: MatchStats) => {
            const human = g.players.white.kind === "human" ? "white" : "black";
            const entry = entryFor(g, stats, BOT_LEVEL);
            if (entry) {
              recordHistory(entry);
              const r: SavedReplay | null = g.replay?.length ? { at: entry.at, names: entry.names, ...(entry.you ? { you: entry.you } : {}), chess960: entry.chess960, result: resultText(entry), frames: g.replay } : null;
              if (r) saveReplay(r);
              lastReplay.current = r;
            }
            if (g.options.mode !== "bot") { recordGame(g, BOT_LEVEL, stats.formEarned[human]); return; }
            // Your trivia Elo moves with your answers against bots (Pass and Play shares a device, so it doesn't count).
            if (stats.answers[human].length) saveTriviaRating(updateTriviaRating(loadTriviaRating(), stats.answers[human]));
            const botId = g.players[human === "white" ? "black" : "white"].botId;
            const meta = await loadBots().then((m) => botList(m).find((b) => b.id === botId)).catch(() => undefined);
            const rating = meta?.rating;
            // Your chess rating moves too, against the bot's chess Elo.
            if (rating) {
              const winner = g.outcome && "winner" in g.outcome ? g.outcome.winner : null;
              saveChessRating(updateChessRating(loadChessRating(), rating.chess, winner ? (winner === human ? 1 : 0) : 0.5, loadTriviaRating().rating));
            }
            const prevBestMatch = loadScores().best?.match;
            let seasonBadges: NewBadge[] = [];
            if (setup.season) {
              // A season match: goals are pieces taken; a Cup tie needs a winner (a shootout counts).
              const season = loadSeason();
              const r = seasonResult(g, human);
              const ratings = Object.fromEntries((await loadBots().then(botList).catch(() => [])).map((b) => [b.id, b.rating.match]));
              const next = season && applyResult(season, setup.season.key, r.goalsFor, r.goalsAgainst, r.result, ratings);
              if (next) saveSeason(next);
              // The season just ended: titles, Cups and promotions earn season badges.
              const h = next && !season?.finished ? honourOf(next) : null;
              if (h) seasonBadges = awardSeasonBadges(h);
            }
            recordGame(g, BOT_LEVEL, stats.formEarned[human], rating, new Date(), usedAssist(stats, human));
            const won = [...awardBadges({ game: g, stats, human, botMatch: rating?.match, prevBestMatch }), ...seasonBadges];
            if (won.length) { setNewBadges(won); setTimeout(() => play("badge"), 2600); }
          }} />
      )}
      {screen === "game" && paused && !open && (
        <PauseMenu onResume={() => setPaused(false)} onRestart={() => { clearMatch(); setResume(undefined); setGameKey((k) => k + 1); setPaused(false); }} onSettings={() => setOpen(true)} onQuit={() => { setPaused(false); leave(); }}
          onFeedback={canFeedback ? () => setFeedback({ from: "pause menu", look: settings.style, match: loadMatch() ?? undefined }) : undefined} />
      )}
      {screen === "online-game" && paused && !open && (
        <PauseMenu online onResume={() => setPaused(false)} onSettings={() => setOpen(true)} onQuit={() => { setPaused(false); setScreen("online"); }}
          onFeedback={canFeedback && onlineGame ? () => setFeedback({ from: "online pause menu", look: settings.style, online: onlineGame.id }) : undefined} />
      )}
      {newBadges.length > 0 && !(screen === "achievements" && tab === "cabinet") && (
        <BadgeToast badges={newBadges} onOpen={() => { setNewBadges([]); setPaused(false); setTab("cabinet"); setScreen("achievements"); }} onClose={() => setNewBadges([])} />
      )}
      {open && <SettingsPanel settings={settings} onChange={setSettings} onClose={() => setOpen(false)} play={play}
        onFeedback={canFeedback ? () => setFeedback({ from: `settings (${screen})`, look: settings.style }) : undefined}
        onBringSaves={canFeedback && !MOVED_TO ? () => { setOpen(false); setBring(null); } : undefined} />}
      {feedback && <FeedbackSheet context={feedback} onClose={() => setFeedback(null)} />}
      {bring !== undefined && <BringSavesSheet initialCode={bring} onClose={() => setBring(undefined)} />}
      {moved && <MovedSheet onClose={() => setMoved(false)} />}
    </div>
  );
}
