import React from 'react';
import { Heart, Pause, Play, Volume2, VolumeX, Home } from 'lucide-react';
import { formatDuration, getAlertStateText } from '../game/data';
import { GameMode, HudSnapshot } from '../game/types';

interface GameHudProps {
  mode: GameMode;
  hud: HudSnapshot;
  muted: boolean;
  paused: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onGoHome: () => void;
}

export default function GameHud({
  mode,
  hud,
  muted,
  paused,
  onToggleMute,
  onTogglePause,
  onGoHome,
}: GameHudProps) {
  const alertState = getAlertStateText(hud.alert);
  const barColor =
    alertState.tone === 'critical'
      ? 'bg-[#E63946]'
      : alertState.tone === 'danger'
        ? 'bg-[#EE964B]'
        : alertState.tone === 'caution'
          ? 'bg-[#F4D35E]'
          : 'bg-[#4ECDC4]';

  const progressText =
    mode === '18'
      ? `${hud.pickCount}/${hud.targetPick} món`
      : mode === '36'
        ? `${hud.slipperCount}/${hud.targetSlippers} đôi`
        : `${hud.pickCount}/${hud.targetPick} ví · ${hud.slipperCount}/${hud.targetSlippers} dép`;

  return (
    <header className="w-full max-w-5xl mx-auto mb-3 rounded-2xl bg-[#1C2541]/92 border border-[#2F3E66] px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mode & Target progress */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-[#94A3B8]">
              Chế độ {mode} · {formatDuration(hud.elapsedSeconds)}
            </span>
            <span className="text-sm sm:text-base font-bold text-[#F4D35E] font-mono tabular-nums whitespace-nowrap">
              {progressText}
            </span>
          </div>
        </div>

        {/* Center: Alert Bar with baseline floor marker */}
        <div className="order-3 sm:order-2 w-full sm:w-auto sm:flex-1 sm:max-w-sm">
          <div className="flex items-center justify-between text-[11px] sm:text-xs mb-1">
            <span className="font-medium text-[#CBD5E1]">
              Cảnh giác · <strong className="text-[#F8FAFC]">{alertState.label}</strong>
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">
              {Math.round(hud.alert)}%
              {hud.baselineAlert > 0 ? ` (nền ${hud.baselineAlert}%)` : ''}
            </span>
          </div>
          <div className="relative h-2.5 w-full rounded-full bg-[#0B132B] border border-[#2F3E66] overflow-hidden">
            {/* Baseline floor shading */}
            {hud.baselineAlert > 0 && (
              <div
                className="absolute inset-y-0 left-0 bg-[#E63946]/30 border-r border-[#E63946]/70"
                style={{ width: `${hud.baselineAlert}%` }}
              />
            )}
            <div
              className={`relative h-full transition-all duration-150 ${barColor}`}
              style={{ width: `${Math.min(100, Math.max(0, hud.alert))}%` }}
            />
          </div>
        </div>

        {/* Right: Strikes + Controls */}
        <div className="order-2 sm:order-3 flex items-center gap-2 shrink-0">
          {/* Lives / detection strikes */}
          <div
            className="flex items-center gap-1 pr-1.5"
            aria-label={`Còn ${hud.strikesLeft} lượt bị phát hiện`}
            title={`Còn ${hud.strikesLeft}/3 lượt trước khi bị bắt`}
          >
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                size={18}
                className={
                  i < hud.strikesLeft
                    ? 'fill-[#E63946] text-[#E63946]'
                    : 'text-[#475569]'
                }
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#243154] text-[#E2E8F0] hover:bg-[#2F3E66] transition-colors"
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? 'Tiếp tục' : 'Tạm dừng'}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#243154] text-[#E2E8F0] hover:bg-[#2F3E66] transition-colors"
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="Về trang chủ"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#243154] text-[#E2E8F0] hover:bg-[#2F3E66] transition-colors"
          >
            <Home size={17} />
          </button>
        </div>
      </div>

      {/* Live status feedback line */}
      <div
        className={`mt-2 pt-1.5 border-t border-[#2F3E66]/70 text-[11px] sm:text-xs font-medium truncate ${
          hud.statusTone === 'danger'
            ? 'text-[#FF8FA3]'
            : hud.statusTone === 'warn'
              ? 'text-[#F4D35E]'
              : hud.statusTone === 'success'
                ? 'text-[#4ECDC4]'
                : 'text-[#94A3B8]'
        }`}
      >
        {hud.statusMessage}
      </div>
    </header>
  );
}
