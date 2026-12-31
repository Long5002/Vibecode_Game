import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Play, Volume2, VolumeX, Lock, Sparkles, X, Copy, Check } from 'lucide-react';
import { audio } from './game/audio';
import {
  EASTER_EGG_TITLE,
  GOALS_18,
  GOALS_36,
  GOALS_ASIAN,
  loadProgress,
  LOSE_TITLES,
  MODE_META,
  saveProgress,
  TITLE_CATALOG,
  TOTAL_TITLES_COUNT,
  WIN_TITLES,
} from './game/data';
import {
  AsianGoal,
  GameMode,
  GameResult,
  HudSnapshot,
  SavedProgress,
  ScreenState,
} from './game/types';
import { StreetLampDecor, ThiefAvatar } from './components/GameIcons';
import GameHud from './components/GameHud';
import Mode18Game from './components/Mode18Game';
import Mode36Game from './components/Mode36Game';
import ModeAsianGame from './components/ModeAsianGame';
import ResultModal from './components/ResultModal';

const INITIAL_HUD: HudSnapshot = {
  alert: 0,
  baselineAlert: 0,
  strikesLeft: 3,
  pickCount: 0,
  slipperCount: 0,
  targetPick: 6,
  targetSlippers: 9,
  elapsedSeconds: 0,
  statusMessage: '',
  statusTone: 'neutral',
  sirenTrigger: 0,
};

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenState>('HOME');
  const [selectedMode, setSelectedMode] = useState<GameMode>('36');
  const [goal18, setGoal18] = useState<number>(6);
  const [goal36, setGoal36] = useState<number>(9);
  const [goalAsian, setGoalAsian] = useState<AsianGoal>(GOALS_ASIAN[0]);
  const [sessionKey, setSessionKey] = useState(0);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [result, setResult] = useState<GameResult | null>(null);
  const [sirenActive, setSirenActive] = useState(false);
  const [showTrophies, setShowTrophies] = useState(false);
  const [showAndroidInfo, setShowAndroidInfo] = useState(false);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  useEffect(() => {
    audio.setMuted(progress.muted);
  }, [progress.muted]);

  const lastSirenRef = useRef(0);

  const handleHudUpdate = useCallback((next: HudSnapshot) => {
    if (next.sirenTrigger > lastSirenRef.current) {
      lastSirenRef.current = next.sirenTrigger;
      setSirenActive(true);
      window.setTimeout(() => setSirenActive(false), 1100);
    }
    setHud(next);
  }, []);

  const toggleMute = () => {
    setProgress((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveProgress(next);
      audio.setMuted(next.muted);
      if (!next.muted) audio.playClick();
      return next;
    });
  };

  const startGame = () => {
    audio.unlock();
    audio.playClick();
    lastSirenRef.current = 0;
    setResult(null);
    setHud({
      ...INITIAL_HUD,
      targetPick: selectedMode === '18' ? goal18 : selectedMode === 'ASIAN' ? goalAsian.pick : 0,
      targetSlippers:
        selectedMode === '36' ? goal36 : selectedMode === 'ASIAN' ? goalAsian.slippers : 0,
    });
    setSessionKey((k) => k + 1);
    setScreen('PLAYING');
  };

  const finalizeGame = useCallback(
    (params: {
      mode: GameMode;
      won: boolean;
      pickCount: number;
      slipperCount: number;
      strikesUsed: number;
      maxAlert: number;
      elapsedSeconds: number;
      reason: string;
    }) => {
      const { mode, won, pickCount, slipperCount, strikesUsed, maxAlert, elapsedSeconds, reason } =
        params;

      if (won) audio.playWin();
      else audio.playLose();

      const goalKey =
        mode === '18'
          ? String(goal18)
          : mode === '36'
            ? String(goal36)
            : `${goalAsian.pick}/${goalAsian.slippers}`;
      const goalLabel =
        mode === '18'
          ? `${goal18} món đồ`
          : mode === '36'
            ? `${goal36} đôi dép`
            : `${goalAsian.pick} móc / ${goalAsian.slippers} dép`;

      const targetPick = mode === '18' ? goal18 : mode === 'ASIAN' ? goalAsian.pick : 0;
      const targetSlippers = mode === '36' ? goal36 : mode === 'ASIAN' ? goalAsian.slippers : 0;

      const loseList = LOSE_TITLES[mode];
      const earned = won
        ? WIN_TITLES[mode][goalKey]
        : loseList[Math.floor((pickCount + slipperCount + Math.floor(elapsedSeconds)) % loseList.length)];

      let unlockedNow = false;
      setProgress((prev) => {
        const next: SavedProgress = {
          ...prev,
          completed18: { ...prev.completed18 },
          completed36: { ...prev.completed36 },
          completedAsian: { ...prev.completedAsian },
          unlockedTitles: [...prev.unlockedTitles],
        };

        if (won) {
          next.totalWins += 1;
          if (next.bestAlertWin === null || maxAlert < next.bestAlertWin) {
            next.bestAlertWin = maxAlert;
          }
          if (mode === '18') next.completed18[goalKey as '6' | '9' | '12'] = true;
          if (mode === '36') next.completed36[goalKey as '9' | '12' | '18'] = true;
          if (mode === 'ASIAN') {
            next.completedAsian[goalKey as '3/6' | '6/12' | '9/18'] = true;
          }
        } else {
          next.totalLosses += 1;
        }

        if (!next.unlockedTitles.includes(earned.title)) {
          next.unlockedTitles.push(earned.title);
        }

        const all36Done =
          next.completed36['9'] && next.completed36['12'] && next.completed36['18'];
        if (all36Done && !next.easterEggUnlocked) {
          next.easterEggUnlocked = true;
          unlockedNow = true;
          if (!next.unlockedTitles.includes(EASTER_EGG_TITLE)) {
            next.unlockedTitles.push(EASTER_EGG_TITLE);
          }
        }

        saveProgress(next);
        return next;
      });

      // Defer setting result slightly so unlockedNow computes accurately
      setResult({
        mode,
        won,
        goalLabel,
        goalKey,
        pickCount,
        slipperCount,
        targetPick,
        targetSlippers,
        strikesUsed,
        maxAlert,
        elapsedSeconds,
        titleEarned: earned.title,
        titleSub: earned.sub,
        unlockedEasterEggNow:
          won &&
          mode === '36' &&
          !progress.easterEggUnlocked &&
          (progress.completed36['9'] || goalKey === '9') &&
          (progress.completed36['12'] || goalKey === '12') &&
          (progress.completed36['18'] || goalKey === '18'),
        reason,
      });
      setScreen('RESULT');
      void unlockedNow;
    },
    [goal18, goal36, goalAsian, progress.completed36, progress.easterEggUnlocked]
  );

  const count36Done = Object.values(progress.completed36).filter(Boolean).length;
  const unlockedSet = new Set(progress.unlockedTitles.map((t) => t.toLowerCase()));
  const unlockedCount = TITLE_CATALOG.filter((item) =>
    unlockedSet.has(item.title.toLowerCase())
  ).length;
  const unlockedWinCount = TITLE_CATALOG.filter(
    (item) => item.category === 'win' && unlockedSet.has(item.title.toLowerCase())
  ).length;
  const unlockedLoseCount = TITLE_CATALOG.filter(
    (item) => item.category === 'lose' && unlockedSet.has(item.title.toLowerCase())
  ).length;
  const totalWinCount = TITLE_CATALOG.filter((item) => item.category === 'win').length;
  const totalLoseCount = TITLE_CATALOG.filter((item) => item.category === 'lose').length;
  const titlePct = Math.round((unlockedCount / TOTAL_TITLES_COUNT) * 100);

  const copyCommand = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedPath(id);
    setTimeout(() => setCopiedPath(null), 1500);
  };

  return (
    <div
      className={`min-h-screen w-full relative overflow-x-hidden bg-[#0B132B] text-[#F8FAFC] ${
        sirenActive ? 'siren-flash' : ''
      }`}
    >
      {/* Atmospheric night-street ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="lamp-halo absolute -top-24 -left-16 h-80 w-80 rounded-full" />
        <div className="lamp-halo-soft absolute top-12 right-0 h-96 w-96 rounded-full" />
        <div className="lamp-halo-soft absolute bottom-0 left-1/3 h-80 w-80 rounded-full" />
        <StreetLampDecor className="hidden lg:block absolute bottom-0 left-6 w-28 opacity-40" />
        <StreetLampDecor className="hidden lg:block absolute bottom-0 right-6 w-28 opacity-40 -scale-x-100" />
      </div>

      {/* Main Content */}
      <main className="relative z-10 min-h-screen flex flex-col justify-between px-4 py-4 sm:px-6 sm:py-6">
        {screen === 'HOME' && (
          <div className="w-full max-w-5xl mx-auto flex flex-col flex-1 justify-center py-4 sm:py-8">
            {/* Compact utility bar */}
            <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#CBD5E1]">
                <span className="font-display font-bold text-base text-[#F4D35E] whitespace-nowrap">
                  Đạo Chích Đại Hiệp
                </span>
                <span aria-hidden="true" className="text-[#475569]">·</span>
                <span className="hidden sm:inline text-[#94A3B8]">
                  Phố đêm Việt Nam
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audio.playClick();
                    setShowTrophies(true);
                  }}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1C2541] border border-[#2F3E66] px-3 py-2 text-xs font-medium text-[#E2E8F0] hover:border-[#F4D35E]/60 transition-colors"
                >
                  <Award size={15} className="text-[#F4D35E]" />
                  <span className="font-mono tabular-nums">
                    Danh hiệu · {unlockedCount}/{TOTAL_TITLES_COUNT}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={progress.muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1C2541] border border-[#2F3E66] text-[#E2E8F0] hover:border-[#F4D35E]/60 transition-colors"
                >
                  {progress.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>
            </div>

            {/* Hero Title */}
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <div className="mx-auto mb-3 w-16 h-16 flex items-center justify-center animate-float-gentle">
                <ThiefAvatar size={62} />
              </div>
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F4D35E] leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Đạo Chích Đại Hiệp
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                Lướt nhẹ dưới ánh đèn vàng phố cũ, tránh chó sủa, đèn cảm biến và ánh mắt dân phố trước khi trời sáng.
              </p>
            </div>

            {/* 3 Difficulty Mode Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {(['18', '36', 'ASIAN'] as GameMode[]).map((mode) => {
                const meta = MODE_META[mode];
                const isSelected = selectedMode === mode;
                const modeDone =
                  mode === '18'
                    ? Object.values(progress.completed18).filter(Boolean).length
                    : mode === '36'
                      ? count36Done
                      : Object.values(progress.completedAsian).filter(Boolean).length;

                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      audio.unlock();
                      audio.playClick();
                      setSelectedMode(mode);
                    }}
                    className={`group flex flex-col justify-between text-left rounded-2xl border p-5 transition-all duration-150 ${
                      isSelected
                        ? 'bg-[#1F2C52] border-[#F4D35E] shadow-[0_0_28px_rgba(244,211,94,0.18)]'
                        : 'bg-[#1C2541]/85 border-[#2F3E66] hover:border-[#EE964B]/70 hover:bg-[#212D4F]'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-2">
                        <span
                          className={`font-display text-3xl font-bold tracking-tight ${
                            isSelected ? 'text-[#F4D35E]' : 'text-[#F8FAFC]'
                          }`}
                        >
                          {meta.code}
                        </span>
                        <span className="text-xs font-medium text-[#94A3B8]">
                          {meta.mapLabel}
                        </span>
                      </div>
                      <h2 className="text-base font-bold text-[#F8FAFC]">
                        {meta.name}
                      </h2>
                      <p className="text-xs font-medium text-[#EE964B] mt-0.5">
                        {meta.tagline}
                      </p>
                      <p className="mt-2.5 text-xs sm:text-[13px] text-[#CBD5E1] leading-relaxed">
                        {meta.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#2F3E66]/80 flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span>Tiến độ: {modeDone}/3 mốc</span>
                      {mode === '36' && (
                        <span className="inline-flex items-center gap-1 text-[#F4D35E]">
                          {progress.easterEggUnlocked ? (
                            <>
                              <Sparkles size={12} />
                              <span>Đã mở danh hiệu ẩn</span>
                            </>
                          ) : (
                            <>
                              <Lock size={11} />
                              <span>Danh hiệu ẩn</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Goal Selector + Primary Start Button */}
            <div className="rounded-2xl bg-[#1C2541]/92 border border-[#2F3E66] p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-[#94A3B8]">
                  Chọn mục tiêu cho chế độ {selectedMode}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedMode === '18' &&
                    GOALS_18.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          audio.playClick();
                          setGoal18(g);
                        }}
                        className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          goal18 === g
                            ? 'bg-[#F4D35E] text-[#0B132B]'
                            : 'bg-[#0B132B] text-[#CBD5E1] border border-[#2F3E66] hover:border-[#F4D35E]/60'
                        }`}
                      >
                        {g} món đồ
                        {progress.completed18[String(g) as '6' | '9' | '12'] ? ' ✓' : ''}
                      </button>
                    ))}
                  {selectedMode === '36' &&
                    GOALS_36.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          audio.playClick();
                          setGoal36(g);
                        }}
                        className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          goal36 === g
                            ? 'bg-[#F4D35E] text-[#0B132B]'
                            : 'bg-[#0B132B] text-[#CBD5E1] border border-[#2F3E66] hover:border-[#F4D35E]/60'
                        }`}
                      >
                        {g} đôi dép
                        {progress.completed36[String(g) as '9' | '12' | '18'] ? ' ✓' : ''}
                      </button>
                    ))}
                  {selectedMode === 'ASIAN' &&
                    GOALS_ASIAN.map((g) => (
                      <button
                        key={g.label}
                        type="button"
                        onClick={() => {
                          audio.playClick();
                          setGoalAsian(g);
                        }}
                        className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                          goalAsian.label === g.label
                            ? 'bg-[#F4D35E] text-[#0B132B]'
                            : 'bg-[#0B132B] text-[#CBD5E1] border border-[#2F3E66] hover:border-[#F4D35E]/60'
                        }`}
                      >
                        {g.label} (ví / dép)
                        {progress.completedAsian[`${g.pick}/${g.slippers}` as '3/6' | '6/12' | '9/18']
                          ? ' ✓'
                          : ''}
                      </button>
                    ))}
                </div>
              </div>

              <button
                type="button"
                onClick={startGame}
                className="flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F4D35E] px-7 py-3.5 text-sm sm:text-base font-bold text-[#0B132B] hover:bg-[#f7dc7a] shadow-[0_6px_24px_rgba(244,211,94,0.28)] transition-all active:scale-95 shrink-0"
              >
                <Play size={18} className="fill-[#0B132B]" />
                <span>Bắt đầu hành nghề</span>
              </button>
            </div>

            {/* Quiet footer */}
            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
              <span>
                3 lần bị phát hiện là thua · Cảnh giác nền tăng sau mỗi lần lộ
              </span>
              <button
                type="button"
                onClick={() => setShowAndroidInfo(true)}
                className="text-[#94A3B8] hover:text-[#F4D35E] underline underline-offset-4 transition-colors"
              >
                Xem cấu trúc dự án Android Studio
              </button>
            </footer>
          </div>
        )}

        {(screen === 'PLAYING' || screen === 'PAUSED' || screen === 'RESULT') && (
          <div className="w-full flex flex-col flex-1 justify-start">
            <GameHud
              mode={selectedMode}
              hud={hud}
              muted={progress.muted}
              paused={screen === 'PAUSED'}
              onToggleMute={toggleMute}
              onTogglePause={() => {
                audio.playClick();
                setScreen((s) => (s === 'PAUSED' ? 'PLAYING' : 'PAUSED'));
              }}
              onGoHome={() => {
                audio.playClick();
                setResult(null);
                setScreen('HOME');
              }}
            />

            <div className="flex-1 flex flex-col justify-center">
              {selectedMode === '18' && (
                <Mode18Game
                  key={sessionKey}
                  goalCount={goal18}
                  paused={screen !== 'PLAYING'}
                  onHudUpdate={handleHudUpdate}
                  onFinish={(stats) =>
                    finalizeGame({
                      mode: '18',
                      won: stats.won,
                      pickCount: stats.pickCount,
                      slipperCount: 0,
                      strikesUsed: stats.strikesUsed,
                      maxAlert: stats.maxAlert,
                      elapsedSeconds: stats.elapsedSeconds,
                      reason: stats.reason,
                    })
                  }
                />
              )}
              {selectedMode === '36' && (
                <Mode36Game
                  key={sessionKey}
                  goalCount={goal36}
                  paused={screen !== 'PLAYING'}
                  onHudUpdate={handleHudUpdate}
                  onFinish={(stats) =>
                    finalizeGame({
                      mode: '36',
                      won: stats.won,
                      pickCount: 0,
                      slipperCount: stats.slipperCount,
                      strikesUsed: stats.strikesUsed,
                      maxAlert: stats.maxAlert,
                      elapsedSeconds: stats.elapsedSeconds,
                      reason: stats.reason,
                    })
                  }
                />
              )}
              {selectedMode === 'ASIAN' && (
                <ModeAsianGame
                  key={sessionKey}
                  goal={goalAsian}
                  paused={screen !== 'PLAYING'}
                  onHudUpdate={handleHudUpdate}
                  onFinish={(stats) =>
                    finalizeGame({
                      mode: 'ASIAN',
                      won: stats.won,
                      pickCount: stats.pickCount,
                      slipperCount: stats.slipperCount,
                      strikesUsed: stats.strikesUsed,
                      maxAlert: stats.maxAlert,
                      elapsedSeconds: stats.elapsedSeconds,
                      reason: stats.reason,
                    })
                  }
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Pause Overlay */}
      {screen === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#070C1D]/78 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#2F3E66] bg-[#1C2541] p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-[#F4D35E]">
              Tạm dừng
            </h2>
            <p className="mt-2 text-xs text-[#CBD5E1]">
              Nép vào bóng râm dưới hiên nhà nghỉ lấy hơi chút đã.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  audio.playClick();
                  setScreen('PLAYING');
                }}
                className="w-full rounded-xl bg-[#F4D35E] py-3 text-sm font-bold text-[#0B132B] hover:bg-[#f7dc7a]"
              >
                Tiếp tục chơi
              </button>
              <button
                type="button"
                onClick={startGame}
                className="w-full rounded-xl bg-[#243154] py-3 text-sm font-semibold text-[#F8FAFC] hover:bg-[#2F3E66]"
              >
                Chơi lại từ đầu
              </button>
              <button
                type="button"
                onClick={() => {
                  audio.playClick();
                  setScreen('HOME');
                }}
                className="w-full rounded-xl bg-transparent border border-[#2F3E66] py-2.5 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result Modal */}
      {screen === 'RESULT' && result && (
        <ResultModal
          result={result}
          easterEggUnlocked={progress.easterEggUnlocked}
          onReplay={startGame}
          onGoHome={() => {
            audio.playClick();
            setResult(null);
            setScreen('HOME');
          }}
        />
      )}

      {/* Trophies Modal */}
      {showTrophies && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#070C1D]/82 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#2F3E66] bg-[#1C2541] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F4D35E]">
                  Sổ danh hiệu
                </h2>
                <p className="text-xs text-[#94A3B8] mt-0.5">
                  Tổng cộng {TOTAL_TITLES_COUNT} danh hiệu có thể mở khóa trong trò chơi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTrophies(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#243154] text-[#CBD5E1] hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            {/* Overall title unlock progress bar */}
            <div className="rounded-xl bg-[#0B132B]/75 border border-[#2F3E66] p-4 mb-4">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[#CBD5E1]">
                  Tiến độ sưu tầm
                </span>
                <span className="font-mono tabular-nums text-sm font-bold text-[#F4D35E]">
                  {unlockedCount}/{TOTAL_TITLES_COUNT} ({titlePct}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#1C2541] border border-[#2F3E66] overflow-hidden">
                <div
                  className="h-full bg-[#F4D35E] transition-all duration-300"
                  style={{ width: `${titlePct}%` }}
                />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                <span>Chiến thắng: {unlockedWinCount}/{totalWinCount}</span>
                <span>Bị bắt: {unlockedLoseCount}/{totalLoseCount}</span>
                <span>Ẩn: {progress.easterEggUnlocked ? 1 : 0}/1</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center mb-5">
              <div className="rounded-lg bg-[#0B132B]/70 p-3">
                <p className="text-[11px] text-[#94A3B8]">Thắng</p>
                <p className="font-mono tabular-nums text-lg font-bold text-[#4ECDC4]">
                  {progress.totalWins}
                </p>
              </div>
              <div className="rounded-lg bg-[#0B132B]/70 p-3">
                <p className="text-[11px] text-[#94A3B8]">Bị tóm</p>
                <p className="font-mono tabular-nums text-lg font-bold text-[#FF8FA3]">
                  {progress.totalLosses}
                </p>
              </div>
              <div className="rounded-lg bg-[#0B132B]/70 p-3">
                <p className="text-[11px] text-[#94A3B8]">Mốc 36</p>
                <p className="font-mono tabular-nums text-lg font-bold text-[#F4D35E]">
                  {count36Done}/3
                </p>
              </div>
            </div>

            {/* Easter egg status */}
            <div
              className={`rounded-xl border p-4 mb-5 ${
                progress.easterEggUnlocked
                  ? 'border-[#F4D35E] bg-[#2C2211]'
                  : 'border-[#2F3E66] bg-[#0B132B]/70'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4D35E] mb-1">
                {progress.easterEggUnlocked ? <Sparkles size={14} /> : <Lock size={14} />}
                <span>Danh hiệu ẩn ({progress.easterEggUnlocked ? 1 : 0}/1)</span>
              </div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                {progress.easterEggUnlocked
                  ? `“${EASTER_EGG_TITLE}”`
                  : 'Hoàn thành đủ 3 mốc 9, 12 và 18 đôi dép ở chế độ 36 để mở khóa.'}
              </p>
            </div>

            {/* Win Titles checklist */}
            <div className="mb-5">
              <h3 className="text-xs font-semibold text-[#94A3B8] mb-2">
                Danh hiệu chiến thắng ({unlockedWinCount}/{totalWinCount})
              </h3>
              <ul className="space-y-2">
                {TITLE_CATALOG.filter((item) => item.category === 'win').map((item) => {
                  const unlocked = unlockedSet.has(item.title.toLowerCase());
                  return (
                    <li
                      key={item.title}
                      className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
                        unlocked
                          ? 'bg-[#0B132B]/75 border-[#F4D35E]/50'
                          : 'bg-[#0B132B]/40 border-[#2F3E66]/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold ${unlocked ? 'text-[#F4D35E]' : 'text-[#94A3B8]'}`}>
                          {unlocked ? item.title : 'Chưa mở khóa'}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {item.condition}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold mt-0.5">
                        {unlocked ? (
                          <Check size={16} className="text-[#4ECDC4]" />
                        ) : (
                          <Lock size={14} className="text-[#64748B]" />
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Lose Titles checklist */}
            <div>
              <h3 className="text-xs font-semibold text-[#94A3B8] mb-2">
                Danh hiệu bị bắt ({unlockedLoseCount}/{totalLoseCount})
              </h3>
              <ul className="space-y-2">
                {TITLE_CATALOG.filter((item) => item.category === 'lose').map((item) => {
                  const unlocked = unlockedSet.has(item.title.toLowerCase());
                  return (
                    <li
                      key={item.title}
                      className={`flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
                        unlocked
                          ? 'bg-[#0B132B]/75 border-[#EE964B]/45'
                          : 'bg-[#0B132B]/40 border-[#2F3E66]/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold ${unlocked ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'}`}>
                          {unlocked ? item.title : 'Chưa mở khóa'}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {item.condition}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold mt-0.5">
                        {unlocked ? (
                          <Check size={16} className="text-[#4ECDC4]" />
                        ) : (
                          <Lock size={14} className="text-[#64748B]" />
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Android Studio Project Reference Modal */}
      {showAndroidInfo && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#070C1D]/82 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#2F3E66] bg-[#1C2541] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl font-bold text-[#F4D35E]">
                Dự án Android Studio
              </h2>
              <button
                type="button"
                onClick={() => setShowAndroidInfo(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#243154] text-[#CBD5E1] hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed mb-4">
              Toàn bộ mã nguồn Android (Kotlin + WebView không cần thư viện ngoài) đã được tạo sẵn trong thư mục <code className="text-[#F4D35E] font-mono">android/</code> kèm file game độc lập <code className="text-[#F4D35E] font-mono">android/app/src/main/assets/index.html</code> và tài liệu <code className="text-[#F4D35E] font-mono">README.md</code>.
            </p>
            <div className="rounded-xl bg-[#0B132B] border border-[#2F3E66] p-4 font-mono text-xs text-[#CBD5E1] space-y-1.5">
              <div>android/</div>
              <div>├── settings.gradle.kts</div>
              <div>├── build.gradle.kts</div>
              <div>├── gradle.properties</div>
              <div>└── app/</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;├── build.gradle.kts</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;└── src/main/</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── AndroidManifest.xml</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── assets/index.html</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── java/com/daochich/daihiep/MainActivity.kt</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── res/ (layout, values, launcher icon)</div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 rounded-lg bg-[#0B132B]/70 border border-[#2F3E66] px-3 py-2 text-xs">
              <code className="text-[#4ECDC4] truncate">
                Mở thư mục android/ bằng Android Studio → Run
              </code>
              <button
                type="button"
                onClick={() => copyCommand('android/app/src/main/assets/index.html', 'assets')}
                className="flex items-center gap-1 shrink-0 text-[#F4D35E] hover:underline"
              >
                {copiedPath === 'assets' ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedPath === 'assets' ? 'Đã chép' : 'Chép đường dẫn'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
