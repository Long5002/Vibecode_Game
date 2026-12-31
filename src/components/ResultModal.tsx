import React from 'react';
import { Award, RotateCcw, Home, Sparkles } from 'lucide-react';
import { EASTER_EGG_TITLE, formatDuration } from '../game/data';
import { GameResult } from '../game/types';

interface ResultModalProps {
  result: GameResult;
  easterEggUnlocked: boolean;
  onReplay: () => void;
  onGoHome: () => void;
}

export default function ResultModal({
  result,
  easterEggUnlocked,
  onReplay,
  onGoHome,
}: ResultModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#070C1D]/82 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-[#2F3E66] bg-[#1C2541] p-6 sm:p-8 shadow-2xl">
        <div className="text-center">
          <p className="text-xs font-semibold text-[#94A3B8] mb-2">
            Chế độ {result.mode} · Mục tiêu {result.goalLabel}
          </p>
          <h2
            className={`font-display text-3xl sm:text-4xl font-bold tracking-tight ${
              result.won ? 'text-[#F4D35E]' : 'text-[#FF8FA3]'
            }`}
          >
            {result.won ? 'Hoàn thành phi vụ' : 'Đã bị phát hiện 3 lần'}
          </h2>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            {result.reason || (result.won ? 'Màn đêm vẫn yên ả như chưa từng có gì xảy ra.' : 'Lần sau bước nhẹ chân hơn nhé.')}
          </p>
        </div>

        {/* Title earned */}
        <div className="mt-6 rounded-xl bg-[#0B132B]/75 border border-[#F4D35E]/35 p-4 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EE964B] mb-1">
            <Award size={15} />
            <span>Danh hiệu đạt được</span>
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC] leading-snug">
            {result.titleEarned}
          </p>
          <p className="mt-1.5 text-xs sm:text-sm text-[#94A3B8]">
            {result.titleSub}
          </p>
        </div>

        {/* Hidden Easter Egg celebration */}
        {(result.unlockedEasterEggNow || (easterEggUnlocked && result.mode === '36' && result.won)) && (
          <div className="mt-4 rounded-xl bg-gradient-to-r from-[#2D2212] via-[#3A2B14] to-[#2D2212] border border-[#F4D35E] p-4 text-center shadow-[0_0_24px_rgba(244,211,94,0.22)]">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4D35E] mb-1">
              <Sparkles size={15} />
              <span>
                {result.unlockedEasterEggNow
                  ? 'Vừa mở khóa Danh hiệu ẩn!'
                  : 'Danh hiệu ẩn đã mở khóa'}
              </span>
            </div>
            <p className="font-display text-base sm:text-lg font-bold text-[#FFF3C4] leading-snug">
              “{EASTER_EGG_TITLE}”
            </p>
          </div>
        )}

        {/* Stats grid */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-lg bg-[#0B132B]/60 p-3">
            <p className="text-[11px] text-[#94A3B8]">Chiến lợi phẩm</p>
            <p className="mt-0.5 font-mono tabular-nums text-base font-bold text-[#F8FAFC]">
              {result.mode === '18'
                ? `${result.pickCount}/${result.targetPick}`
                : result.mode === '36'
                  ? `${result.slipperCount}/${result.targetSlippers}`
                  : `${result.pickCount}/${result.slipperCount}`}
            </p>
          </div>
          <div className="rounded-lg bg-[#0B132B]/60 p-3">
            <p className="text-[11px] text-[#94A3B8]">Cảnh giác cao nhất</p>
            <p className="mt-0.5 font-mono tabular-nums text-base font-bold text-[#F4D35E]">
              {result.maxAlert}%
            </p>
          </div>
          <div className="rounded-lg bg-[#0B132B]/60 p-3">
            <p className="text-[11px] text-[#94A3B8]">Số lần lộ</p>
            <p className="mt-0.5 font-mono tabular-nums text-base font-bold text-[#FF8FA3]">
              {result.strikesUsed}/3
            </p>
          </div>
          <div className="rounded-lg bg-[#0B132B]/60 p-3">
            <p className="text-[11px] text-[#94A3B8]">Thời gian</p>
            <p className="mt-0.5 font-mono tabular-nums text-base font-bold text-[#4ECDC4]">
              {formatDuration(result.elapsedSeconds)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onReplay}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#F4D35E] px-5 py-3 text-sm font-bold text-[#0B132B] hover:bg-[#f7dc7a] transition-colors whitespace-nowrap"
          >
            <RotateCcw size={17} />
            <span>Chơi lại</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#243154] px-5 py-3 text-sm font-semibold text-[#F8FAFC] hover:bg-[#2F3E66] transition-colors whitespace-nowrap"
          >
            <Home size={17} />
            <span>Về trang chủ</span>
          </button>
        </div>
      </div>
    </div>
  );
}
