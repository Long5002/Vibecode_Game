import React, { useEffect, useRef, useState } from 'react';
import { Eye, Lightbulb } from 'lucide-react';
import { audio } from '../game/audio';
import {
  getBaselineAlert,
  getSensitivityMultiplier,
  SLIPPER_ITEMS,
  VIETNAMESE_HOUSES,
} from '../game/data';
import { HudSnapshot, SlipperItem } from '../game/types';
import { CaretakerGlyph, GuardDogGlyph, SlipperGlyph, ThiefAvatar } from './GameIcons';

interface Mode36GameProps {
  goalCount: number;
  paused: boolean;
  onHudUpdate: (hud: HudSnapshot) => void;
  onFinish: (stats: {
    won: boolean;
    slipperCount: number;
    strikesUsed: number;
    maxAlert: number;
    elapsedSeconds: number;
    reason: string;
  }) => void;
}

type HazardKind = 'none' | 'dog' | 'light' | 'door' | 'caretaker';
type HazardPhase = 'calm' | 'warn' | 'active';

interface HouseCell {
  index: number;
  row: number;
  col: number;
  name: string;
  subtitle: string;
  roofTone: string;
  hasLantern: boolean;
  slipper: SlipperItem | null;
  stolen: boolean;
  hazard: HazardKind;
  hazardPhase: HazardPhase;
  hazardTimer: number;
}

function buildInitialGrid(goalCount: number): HouseCell[] {
  const cells: HouseCell[] = VIETNAMESE_HOUSES.map((h, i) => ({
    index: i,
    row: Math.floor(i / 6),
    col: i % 6,
    name: h.name,
    subtitle: h.subtitle,
    roofTone: h.roofTone,
    hasLantern: h.hasLantern,
    slipper: null,
    stolen: false,
    hazard: 'none',
    hazardPhase: 'calm',
    hazardTimer: 3 + Math.random() * 4,
  }));

  // Place slippers (at least goalCount + 6 spare houses so player can route around hazards)
  const indices = cells.map((c) => c.index).filter((idx) => idx !== 14);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const totalSlippers = Math.min(30, goalCount + 6);
  indices.slice(0, totalSlippers).forEach((cellIdx, k) => {
    cells[cellIdx].slipper = SLIPPER_ITEMS[k % SLIPPER_ITEMS.length];
  });

  // Place hazards scaled slightly by goal difficulty
  const dogCount = goalCount >= 18 ? 6 : goalCount >= 12 ? 5 : 4;
  const lightCount = goalCount >= 18 ? 6 : 5;
  const doorCount = goalCount >= 18 ? 6 : 4;

  const hazardPool = indices.filter((idx) => Math.abs(Math.floor(idx / 6) - 2) + Math.abs((idx % 6) - 2) > 1);
  let cursor = 0;
  for (let d = 0; d < dogCount && cursor < hazardPool.length; d++, cursor++) {
    cells[hazardPool[cursor]].hazard = 'dog';
    cells[hazardPool[cursor]].hazardTimer = 2.6 + Math.random() * 3.8;
  }
  for (let l = 0; l < lightCount && cursor < hazardPool.length; l++, cursor++) {
    cells[hazardPool[cursor]].hazard = 'light';
    cells[hazardPool[cursor]].hazardTimer = 2.2 + Math.random() * 3.4;
  }
  for (let r = 0; r < doorCount && cursor < hazardPool.length; r++, cursor++) {
    cells[hazardPool[cursor]].hazard = 'door';
    cells[hazardPool[cursor]].hazardTimer = 3.2 + Math.random() * 4;
  }

  // Every house without slippers has a caretaker watching to raise difficulty!
  cells.forEach((cell) => {
    if (!cell.slipper) {
      cell.hazard = 'caretaker';
      cell.hazardPhase = 'calm';
      // Starting tile (index 14) gets a safe grace window on spawn
      cell.hazardTimer = cell.index === 14 ? 6.5 : 2.2 + Math.random() * 3.4;
    }
  });

  return cells;
}

export default function Mode36Game({
  goalCount,
  paused,
  onHudUpdate,
  onFinish,
}: Mode36GameProps) {
  const [cells, setCells] = useState<HouseCell[]>(() => buildInitialGrid(goalCount));
  const [playerPos, setPlayerPos] = useState({ row: 2, col: 2 });
  const [selectedHouseMsg, setSelectedHouseMsg] = useState<string>('Chọn ô nhà kề bên để di chuyển lén lút');
  const [justStolenIdx, setJustStolenIdx] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const playerRef = useRef(playerPos);
  playerRef.current = playerPos;
  const cellsRef = useRef(cells);
  cellsRef.current = cells;

  const simRef = useRef({
    alert: 0,
    maxAlert: 0,
    strikesUsed: 0,
    slipperCount: 0,
    elapsed: 0,
    statusMessage: 'Lẻn vào hiên nhà có dép, né chó sủa, đèn cảm biến và cửa mở',
    statusTone: 'neutral' as HudSnapshot['statusTone'],
    sirenTrigger: 0,
    invulnTimer: 0,
    finished: false,
  });

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;

  const triggerCaught = (reason: string) => {
    const sim = simRef.current;
    if (sim.finished || sim.invulnTimer > 0) return;
    sim.strikesUsed += 1;
    sim.sirenTrigger += 1;
    sim.invulnTimer = 1.6;
    audio.playSiren();
    setShaking(true);
    setTimeout(() => setShaking(false), 380);
    sim.statusMessage = `${reason} (Cảnh giác nền: ${getBaselineAlert(sim.strikesUsed)}%)`;
    sim.statusTone = 'danger';

    if (sim.strikesUsed >= 3) {
      sim.finished = true;
      onFinishRef.current({
        won: false,
        slipperCount: sim.slipperCount,
        strikesUsed: sim.strikesUsed,
        maxAlert: Math.round(sim.maxAlert),
        elapsedSeconds: sim.elapsed,
        reason,
      });
    } else {
      sim.alert = Math.max(getBaselineAlert(sim.strikesUsed), sim.alert * 0.42);
    }
  };

  const addAlert = (delta: number, reason: string) => {
    const sim = simRef.current;
    if (sim.finished) return;
    sim.alert = Math.min(100, sim.alert + delta * getSensitivityMultiplier(sim.strikesUsed));
    if (sim.alert > sim.maxAlert) sim.maxAlert = sim.alert;
    if (sim.alert >= 100) triggerCaught(reason);
  };

  const attemptStealAt = (row: number, col: number) => {
    const sim = simRef.current;
    if (pausedRef.current || sim.finished) return;
    const idx = row * 6 + col;
    const cell = cellsRef.current[idx];
    if (!cell || !cell.slipper || cell.stolen) return;

    if (cell.hazard !== 'none' && cell.hazardPhase === 'active') {
      const msg =
        cell.hazard === 'dog'
          ? `Chó ở ${cell.name} đang sủa inh ỏi!`
          : cell.hazard === 'light'
            ? `Đèn cảm biến ở ${cell.name} bật sáng choang!`
            : cell.hazard === 'caretaker'
              ? `Người trông nhà ${cell.name} phát hiện bóng dáng!`
              : `Chủ nhà ${cell.name} vừa mở cửa bước ra!`;
      triggerCaught(msg);
      return;
    }

    audio.playStealSuccess();
    sim.slipperCount += 1;
    setJustStolenIdx(idx);
    setTimeout(() => setJustStolenIdx(null), 500);
    setSelectedHouseMsg(`Đã chôm ${cell.slipper.name} tại ${cell.name}!`);
    sim.statusMessage = `Lấy gọn ${cell.slipper.name.toLowerCase()} ở ${cell.name}`;
    sim.statusTone = 'success';

    setCells((prev) =>
      prev.map((c) => (c.index === idx ? { ...c, stolen: true } : c))
    );

    const riskBonus = cell.hazardPhase === 'warn' ? 9 : 6.2;
    addAlert(riskBonus, 'Lấy dép hơi mạnh tay làm cả xóm tỉnh giấc!');

    if (sim.slipperCount >= goalCount && !sim.finished) {
      sim.finished = true;
      onFinishRef.current({
        won: true,
        slipperCount: sim.slipperCount,
        strikesUsed: sim.strikesUsed,
        maxAlert: Math.round(sim.maxAlert),
        elapsedSeconds: sim.elapsed,
        reason: 'Đã hoàn thành phi vụ trộm dép trong đêm!',
      });
    }
  };

  const moveTo = (row: number, col: number) => {
    const sim = simRef.current;
    if (pausedRef.current || sim.finished) return;
    if (row < 0 || row > 5 || col < 0 || col > 5) return;

    const cur = playerRef.current;
    const dist = Math.abs(cur.row - row) + Math.abs(cur.col - col);

    if (dist === 0) {
      attemptStealAt(row, col);
      return;
    }
    if (dist !== 1) return;

    audio.playFootstep();
    setPlayerPos({ row, col });
    const targetCell = cellsRef.current[row * 6 + col];
    setSelectedHouseMsg(`${targetCell.name} · ${targetCell.subtitle}`);

    // Hazard checks on entry
    if (targetCell.hazard === 'dog') {
      if (targetCell.hazardPhase === 'active') {
        audio.playDogBark(1.1);
        triggerCaught(`Bị chó nhà ${targetCell.name} phát hiện!`);
      } else {
        audio.playDogBark(0.65);
        addAlert(9, 'Tiếng chó sủa kéo cả ngõ ra xem!');
        sim.statusMessage = `Chó ở ${targetCell.name} đang gầm gừ!`;
        sim.statusTone = 'warn';
      }
    } else if (targetCell.hazard === 'light' && targetCell.hazardPhase === 'active') {
      audio.playHazardBump();
      addAlert(24, `Đèn cảm biến chiếu thẳng mặt tại ${targetCell.name}!`);
      sim.statusMessage = `Đèn bật sáng tại ${targetCell.name}! Đứng yên hoặc rút lui!`;
      sim.statusTone = 'danger';
    } else if (targetCell.hazard === 'door' && targetCell.hazardPhase === 'active') {
      audio.playDoorCreak();
      triggerCaught(`Người nhà ${targetCell.name} mở cửa thấy bóng!`);
    } else if (targetCell.hazard === 'caretaker') {
      if (targetCell.hazardPhase === 'active') {
        audio.playDoorCreak();
        triggerCaught(`Người trông nhà ${targetCell.name} bắt gặp ngay trước hiên!`);
      } else if (targetCell.hazardPhase === 'warn') {
        addAlert(10, `Người trông nhà ${targetCell.name} đang tỉnh giấc!`);
        sim.statusMessage = `Cẩn thận! Người trông nhà ${targetCell.name} đang ngó ra!`;
        sim.statusTone = 'warn';
      } else {
        sim.statusMessage = `Nhà không có dép · Có người trông đang ngủ gật, lướt nhanh qua!`;
        sim.statusTone = 'neutral';
      }
    } else if (targetCell.slipper && !targetCell.stolen) {
      sim.statusMessage = `Có ${targetCell.slipper.name} trước hiên! Chạm lại hoặc bấm "Nhặt dép"`;
      sim.statusTone = 'neutral';
    }
  };

  // Keyboard support (WASD / Arrow keys / Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      const { row, col } = playerRef.current;
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') moveTo(row - 1, col);
      else if (k === 'arrowdown' || k === 's') moveTo(row + 1, col);
      else if (k === 'arrowleft' || k === 'a') moveTo(row, col - 1);
      else if (k === 'arrowright' || k === 'd') moveTo(row, col + 1);
      else if (k === ' ' || k === 'enter') attemptStealAt(row, col);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goalCount]);

  // Simulation loop for hazards & alert decay
  useEffect(() => {
    const timer = window.setInterval(() => {
      const sim = simRef.current;
      if (!pausedRef.current && !sim.finished) {
        const dt = 0.16;
        sim.elapsed += dt;
        if (sim.invulnTimer > 0) sim.invulnTimer -= dt;

        const floor = getBaselineAlert(sim.strikesUsed);
        if (sim.alert > floor) {
          sim.alert = Math.max(floor, sim.alert - dt * 2.1);
        }

        const p = playerRef.current;
        const speedMult = 1 + sim.strikesUsed * 0.18;

        const prevCells = cellsRef.current;
        const pendingAlerts: Array<{ delta: number; reason: string }> = [];
        let pendingCaught: string | null = null;
        let barkIntensity = 0;
        let playCreak = false;
        let changed = false;

        const nextCells = prevCells.map((c) => {
          if (c.hazard === 'none') return c;
          let nextTimer = c.hazardTimer - dt * speedMult;
          let nextPhase = c.hazardPhase;
          if (nextTimer <= 0) {
            if (c.hazardPhase === 'calm') {
              nextPhase = 'warn';
              nextTimer = c.hazard === 'dog' ? 1.4 : c.hazard === 'caretaker' ? 1.15 : 1.25;
              if (
                Math.abs(c.row - p.row) + Math.abs(c.col - p.col) <= 1 &&
                c.hazard === 'dog'
              ) {
                barkIntensity = Math.max(barkIntensity, 0.55);
              }
            } else if (c.hazardPhase === 'warn') {
              nextPhase = 'active';
              nextTimer = c.hazard === 'light' ? 2.1 : c.hazard === 'caretaker' ? 1.85 : 1.9;
              if (
                (c.hazard === 'door' || c.hazard === 'caretaker') &&
                Math.abs(c.row - p.row) + Math.abs(c.col - p.col) <= 1
              ) {
                playCreak = true;
              }
              if (c.hazard === 'dog' && Math.abs(c.row - p.row) + Math.abs(c.col - p.col) <= 1) {
                barkIntensity = Math.max(barkIntensity, 1.0);
              }
              if (c.row === p.row && c.col === p.col) {
                if (c.hazard === 'light') {
                  pendingAlerts.push({ delta: 26, reason: `Đèn cảm biến nhà ${c.name} chiếu trúng!` });
                } else {
                  pendingCaught =
                    c.hazard === 'dog'
                      ? `Chó nhà ${c.name} bất ngờ sủa dữ dội!`
                      : c.hazard === 'caretaker'
                        ? `Người trông nhà ${c.name} bật dậy bắt quả tang!`
                        : `Cửa nhà ${c.name} đột ngột bật mở!`;
                }
              }
            } else {
              nextPhase = 'calm';
              nextTimer =
                c.hazard === 'caretaker'
                  ? 2.6 + Math.random() * 2.8
                  : 3.2 + Math.random() * 3.8;
            }
          }
          if (nextPhase !== c.hazardPhase || Math.abs(nextTimer - c.hazardTimer) > 0.01) {
            changed = true;
            return { ...c, hazardPhase: nextPhase, hazardTimer: nextTimer };
          }
          return c;
        });

        if (changed) {
          cellsRef.current = nextCells;
          setCells(nextCells);
        }
        if (barkIntensity > 0) audio.playDogBark(barkIntensity);
        if (playCreak) audio.playDoorCreak();
        pendingAlerts.forEach((a) => addAlert(a.delta, a.reason));
        if (pendingCaught) triggerCaught(pendingCaught);
      }

      onHudRef.current({
        alert: sim.alert,
        baselineAlert: getBaselineAlert(sim.strikesUsed),
        strikesLeft: Math.max(0, 3 - sim.strikesUsed),
        pickCount: 0,
        slipperCount: sim.slipperCount,
        targetPick: 0,
        targetSlippers: goalCount,
        elapsedSeconds: sim.elapsed,
        statusMessage: sim.statusMessage,
        statusTone: sim.statusTone,
        sirenTrigger: sim.sirenTrigger,
      });
    }, 160);

    return () => window.clearInterval(timer);
  }, [goalCount]);

  const curCell = cells[playerPos.row * 6 + playerPos.col];
  const canStealHere = Boolean(curCell && curCell.slipper && !curCell.stolen);

  return (
    <div className="flex flex-col gap-3 w-full max-w-4xl mx-auto">
      {/* 6x6 Vietnamese Neighborhood Grid */}
      <div
        className={`grid grid-cols-6 gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-2xl border border-[#2F3E66] bg-[#091024] shadow-2xl ${
          shaking ? 'animate-shake' : ''
        }`}
      >
        {cells.map((cell) => {
          const isPlayer = cell.row === playerPos.row && cell.col === playerPos.col;
          const isAdjacent =
            Math.abs(cell.row - playerPos.row) + Math.abs(cell.col - playerPos.col) === 1;
          const isDanger = cell.hazardPhase === 'active';
          const isWarn = cell.hazardPhase === 'warn';

          let cellBorder = 'border-[#253257]';
          let cellBg = 'bg-[#141E38]';
          if (isPlayer) {
            cellBorder = 'border-[#F4D35E] ring-2 ring-[#F4D35E]/40';
            cellBg = 'bg-[#1D2A4D]';
          } else if (isDanger) {
            cellBorder = 'border-[#E63946]';
            cellBg = cell.hazard === 'light' ? 'bg-[#3C3422]' : 'bg-[#351A28]';
          } else if (isWarn) {
            cellBorder = 'border-[#EE964B]';
            cellBg = 'bg-[#292335]';
          } else if (isAdjacent) {
            cellBorder = 'border-[#3C4F82] hover:border-[#F4D35E]/70';
            cellBg = 'bg-[#182442] hover:bg-[#1F2E54]';
          }

          return (
            <button
              key={cell.index}
              type="button"
              onClick={() => moveTo(cell.row, cell.col)}
              className={`relative flex flex-col items-center justify-between aspect-square rounded-xl border p-1 sm:p-1.5 transition-all duration-150 select-none overflow-hidden ${cellBorder} ${cellBg} ${
                isAdjacent || isPlayer ? 'cursor-pointer' : 'opacity-85 cursor-default'
              } ${justStolenIdx === cell.index ? 'scale-95' : ''}`}
              title={`${cell.name} — ${cell.subtitle}`}
            >
              {/* Subtle roof strip */}
              <span
                className="absolute top-0 left-0 right-0 h-1.5 opacity-90"
                style={{ backgroundColor: cell.roofTone }}
              />
              {/* Warm lantern dot */}
              {cell.hasLantern && (
                <span className="absolute top-2 right-1.5 h-1.5 w-1.5 rounded-full bg-[#F4D35E] shadow-[0_0_8px_#F4D35E]" />
              )}

              {/* Hazard signifier */}
              {cell.hazard !== 'none' && cell.hazard !== 'caretaker' && (
                <span className="absolute top-2 left-1 z-10 flex items-center justify-center">
                  {cell.hazard === 'dog' && (
                    <GuardDogGlyph barking={isDanger} size={18} />
                  )}
                  {cell.hazard === 'light' && (
                    <Lightbulb
                      size={15}
                      className={
                        isDanger
                          ? 'text-[#F4D35E] drop-shadow-[0_0_6px_#F4D35E]'
                          : isWarn
                            ? 'text-[#EE964B]'
                            : 'text-[#64748B]'
                      }
                    />
                  )}
                  {cell.hazard === 'door' && (
                    <Eye
                      size={15}
                      className={
                        isDanger
                          ? 'text-[#E63946]'
                          : isWarn
                            ? 'text-[#EE964B]'
                            : 'text-[#64748B]'
                      }
                    />
                  )}
                </span>
              )}

              {/* Caretaker badge when player stands on a slipperless guarded house */}
              {isPlayer && cell.hazard === 'caretaker' && (
                <span className="absolute top-1.5 left-1 z-10">
                  <CaretakerGlyph phase={cell.hazardPhase} size={18} />
                </span>
              )}

              {/* Center porch: Thief, Slippers, or House Caretaker */}
              <div className="mt-2.5 flex flex-1 items-center justify-center">
                {isPlayer ? (
                  <ThiefAvatar size={30} crouching={canStealHere} />
                ) : cell.slipper && !cell.stolen ? (
                  <div className="transition-transform hover:scale-105">
                    <SlipperGlyph
                      kind={cell.slipper.kind}
                      color={cell.slipper.color}
                      accent={cell.slipper.accent}
                      size={26}
                    />
                  </div>
                ) : cell.hazard === 'caretaker' ? (
                  <CaretakerGlyph phase={cell.hazardPhase} size={27} />
                ) : (
                  <span className="text-[10px] text-[#475569]">—</span>
                )}
              </div>

              {/* House name (readable on tablet/desktop, compact on tiny phone) */}
              <span className="w-full truncate text-center text-[8px] sm:text-[10px] font-medium leading-tight text-[#CBD5E1]">
                {cell.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom quick action strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 rounded-xl bg-[#1C2541]/85 border border-[#2F3E66] px-4 py-2.5">
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="truncate text-xs sm:text-sm font-medium text-[#F8FAFC]">
            {selectedHouseMsg}
          </p>
          <p className="text-[11px] text-[#94A3B8]">
            Chạm ô kề bên (hoặc WASD/mũi tên) để đi · Nhà không có dép có người trông nhà canh chừng!
          </p>
        </div>

        <button
          type="button"
          disabled={!canStealHere}
          onClick={() => attemptStealAt(playerPos.row, playerPos.col)}
          className={`shrink-0 whitespace-nowrap rounded-lg px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
            canStealHere
              ? 'bg-[#F4D35E] text-[#0B132B] hover:bg-[#f7dc7a] shadow-[0_0_16px_rgba(244,211,94,0.3)]'
              : 'bg-[#243154] text-[#64748B] cursor-not-allowed'
          }`}
        >
          {canStealHere
            ? 'Nhặt đôi dép này'
            : curCell?.hazard === 'caretaker'
              ? 'Có người trông nhà'
              : 'Không có dép'}
        </button>
      </div>
    </div>
  );
}
