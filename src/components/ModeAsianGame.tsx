import React, { useEffect, useRef, useState } from 'react';
import { Eye, Lightbulb, Hand } from 'lucide-react';
import { audio } from '../game/audio';
import {
  getBaselineAlert,
  getSensitivityMultiplier,
  POCKET_ITEMS,
  SLIPPER_ITEMS,
  VIETNAMESE_HOUSES,
} from '../game/data';
import { AsianGoal, HudSnapshot, PocketItem, SlipperItem } from '../game/types';
import { GuardDogGlyph, PocketGlyph, SlipperGlyph, ThiefAvatar } from './GameIcons';

interface ModeAsianGameProps {
  goal: AsianGoal;
  paused: boolean;
  onHudUpdate: (hud: HudSnapshot) => void;
  onFinish: (stats: {
    won: boolean;
    pickCount: number;
    slipperCount: number;
    strikesUsed: number;
    maxAlert: number;
    elapsedSeconds: number;
    reason: string;
  }) => void;
}

type HazardKind = 'none' | 'dog' | 'light' | 'door';
type HazardPhase = 'calm' | 'warn' | 'active';

interface AsianCell {
  index: number;
  row: number;
  col: number;
  isRoad: boolean;
  name: string;
  roofTone: string;
  hasLantern: boolean;
  // House fields
  slipper: SlipperItem | null;
  slipperStolen: boolean;
  hazard: HazardKind;
  hazardPhase: HazardPhase;
  hazardTimer: number;
  // Road fields
  hasPedestrian: boolean;
  pedItem: PocketItem | null;
  pedState: 'walking' | 'warning' | 'looking';
  pedTimer: number;
  hasPothole: boolean;
}

function buildAsianBoard(goal: AsianGoal): AsianCell[] {
  const cells: AsianCell[] = [];
  let houseIdx = 0;

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const isRoad = col === 2;
      const house = VIETNAMESE_HOUSES[houseIdx % VIETNAMESE_HOUSES.length];
      if (!isRoad) houseIdx++;
      cells.push({
        index: row * 5 + col,
        row,
        col,
        isRoad,
        name: isRoad ? `Phố đêm · Đoạn ${row + 1}` : house.name,
        roofTone: isRoad ? '#334155' : house.roofTone,
        hasLantern: isRoad ? row % 2 === 0 : house.hasLantern,
        slipper: null,
        slipperStolen: false,
        hazard: 'none',
        hazardPhase: 'calm',
        hazardTimer: 3 + Math.random() * 3.5,
        hasPedestrian: false,
        pedItem: null,
        pedState: 'walking',
        pedTimer: 3 + Math.random() * 3.2,
        hasPothole: false,
      });
    }
  }

  // Fill slippers on side houses (20 houses total)
  const houseCells = cells.filter((c) => !c.isRoad).map((c) => c.index);
  for (let i = houseCells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [houseCells[i], houseCells[j]] = [houseCells[j], houseCells[i]];
  }
  const slipperCount = Math.min(20, Math.max(goal.slippers + 2, 12));
  houseCells.slice(0, slipperCount).forEach((idx, k) => {
    cells[idx].slipper = SLIPPER_ITEMS[k % SLIPPER_ITEMS.length];
  });

  // Add hazards on side houses
  const hazards: HazardKind[] = ['dog', 'light', 'door', 'dog', 'light', 'door', 'dog', 'light'];
  houseCells.slice(0, Math.min(hazards.length, goal.slippers >= 12 ? 8 : 6)).forEach((idx, k) => {
    cells[idx].hazard = hazards[k];
  });

  // Populate center 1x5 road with initial pedestrians & 1 pothole
  cells[2].hasPedestrian = true; // (0,2)
  cells[2].pedItem = POCKET_ITEMS[0];
  cells[12].hasPedestrian = true; // (2,2)
  cells[12].pedItem = POCKET_ITEMS[1];
  cells[22].hasPedestrian = true; // (4,2)
  cells[22].pedItem = POCKET_ITEMS[2];
  cells[7].hasPothole = true; // (1,2)

  return cells;
}

export default function ModeAsianGame({
  goal,
  paused,
  onHudUpdate,
  onFinish,
}: ModeAsianGameProps) {
  const [cells, setCells] = useState<AsianCell[]>(() => buildAsianBoard(goal));
  const [playerPos, setPlayerPos] = useState({ row: 2, col: 2 });
  const [pinching, setPinching] = useState(false);
  const [pinchProgress, setPinchProgress] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [hintText, setHintText] = useState('Giữa đường móc túi · Hai bên trộm dép!');

  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cellsRef = useRef(cells);
  cellsRef.current = cells;
  const playerRef = useRef(playerPos);
  playerRef.current = playerPos;
  const pinchHeldRef = useRef(false);
  const pinchProgressRef = useRef(0);

  const simRef = useRef({
    alert: 0,
    maxAlert: 0,
    strikesUsed: 0,
    pickCount: 0,
    slipperCount: 0,
    elapsed: 0,
    statusMessage: `Mục tiêu: ${goal.pick} móc túi và ${goal.slippers} đôi dép`,
    statusTone: 'neutral' as HudSnapshot['statusTone'],
    sirenTrigger: 0,
    invulnTimer: 0,
    finished: false,
    pedSpawnCooldown: 2.5,
  });

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;

  const checkWin = () => {
    const sim = simRef.current;
    if (
      !sim.finished &&
      sim.pickCount >= goal.pick &&
      sim.slipperCount >= goal.slippers
    ) {
      sim.finished = true;
      onFinishRef.current({
        won: true,
        pickCount: sim.pickCount,
        slipperCount: sim.slipperCount,
        strikesUsed: sim.strikesUsed,
        maxAlert: Math.round(sim.maxAlert),
        elapsedSeconds: sim.elapsed,
        reason: 'Chinh phục thành công chế độ ASIAN!',
      });
    }
  };

  const triggerCaught = (reason: string) => {
    const sim = simRef.current;
    if (sim.finished || sim.invulnTimer > 0) return;
    sim.strikesUsed += 1;
    sim.sirenTrigger += 1;
    sim.invulnTimer = 1.65;
    pinchHeldRef.current = false;
    pinchProgressRef.current = 0;
    setPinching(false);
    setPinchProgress(0);
    audio.playSiren();
    setShaking(true);
    setTimeout(() => setShaking(false), 380);
    sim.statusMessage = `${reason} (Cảnh giác nền: ${getBaselineAlert(sim.strikesUsed)}%)`;
    sim.statusTone = 'danger';

    if (sim.strikesUsed >= 3) {
      sim.finished = true;
      onFinishRef.current({
        won: false,
        pickCount: sim.pickCount,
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

  const stealSlipperAt = (row: number, col: number) => {
    const sim = simRef.current;
    if (pausedRef.current || sim.finished) return;
    const idx = row * 5 + col;
    const cell = cellsRef.current[idx];
    if (!cell || cell.isRoad || !cell.slipper || cell.slipperStolen) return;

    if (cell.hazard !== 'none' && cell.hazardPhase === 'active') {
      triggerCaught(
        cell.hazard === 'dog'
          ? `Chó nhà ${cell.name} đang sủa!`
          : cell.hazard === 'light'
            ? `Đèn cảm biến bật sáng tại ${cell.name}!`
            : `Người nhà ${cell.name} mở cửa!`
      );
      return;
    }

    audio.playStealSuccess();
    sim.slipperCount += 1;
    setCells((prev) =>
      prev.map((c) => (c.index === idx ? { ...c, slipperStolen: true } : c))
    );
    setHintText(`+1 ${cell.slipper.name} tại ${cell.name}`);
    sim.statusMessage = `Đã chôm ${cell.slipper.name.toLowerCase()}!`;
    sim.statusTone = 'success';
    addAlert(6.5, 'Trộm dép gây động cả hai dãy phố!');
    checkWin();
  };

  const moveTo = (row: number, col: number) => {
    const sim = simRef.current;
    if (pausedRef.current || sim.finished) return;
    if (row < 0 || row > 4 || col < 0 || col > 4) return;

    const cur = playerRef.current;
    const dist = Math.abs(cur.row - row) + Math.abs(cur.col - col);
    if (dist === 0) {
      const c = cellsRef.current[row * 5 + col];
      if (!c.isRoad) stealSlipperAt(row, col);
      return;
    }
    if (dist !== 1) return;

    pinchHeldRef.current = false;
    pinchProgressRef.current = 0;
    setPinching(false);
    setPinchProgress(0);

    audio.playFootstep();
    setPlayerPos({ row, col });
    const cell = cellsRef.current[row * 5 + col];

    if (cell.isRoad) {
      if (cell.hasPothole) {
        audio.playHazardBump();
        addAlert(15, 'Vấp ổ gà ngay giữa phố!');
        setHintText('Ổ gà giữa đường — cẩn thận!');
        sim.statusMessage = 'Suýt ngã vì ổ gà giữa phố!';
        sim.statusTone = 'warn';
      } else if (cell.hasPedestrian && cell.pedItem) {
        setHintText(`Giữ nút "Móc túi" để rút ${cell.pedItem.shortLabel}!`);
      } else {
        setHintText('Đường giữa — chờ người đi qua hoặc tạt sang hai dãy nhà');
      }
    } else {
      setHintText(cell.name);
      if (cell.hazard === 'dog' && cell.hazardPhase === 'active') {
        audio.playDogBark(1.1);
        triggerCaught(`Chó nhà ${cell.name} phát hiện!`);
      } else if (cell.hazard === 'dog') {
        audio.playDogBark(0.6);
        addAlert(9, 'Chó sủa vang dội giữa hẻm!');
      } else if (cell.hazard === 'light' && cell.hazardPhase === 'active') {
        audio.playHazardBump();
        addAlert(24, `Đèn cảm biến nhà ${cell.name} bật sáng!`);
      } else if (cell.hazard === 'door' && cell.hazardPhase === 'active') {
        audio.playDoorCreak();
        triggerCaught(`Chủ nhà ${cell.name} vừa mở cửa!`);
      }
    }
  };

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
      else if (k === ' ' || k === 'enter') {
        const cur = cellsRef.current[row * 5 + col];
        if (cur.isRoad) {
          pinchHeldRef.current = true;
          setPinching(true);
        } else {
          stealSlipperAt(row, col);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        pinchHeldRef.current = false;
        setPinching(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [goal]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const sim = simRef.current;
      if (!pausedRef.current && !sim.finished) {
        const dt = 0.1;
        sim.elapsed += dt;
        if (sim.invulnTimer > 0) sim.invulnTimer -= dt;

        const floor = getBaselineAlert(sim.strikesUsed);
        if (sim.alert > floor) {
          sim.alert = Math.max(floor, sim.alert - dt * 2.2);
        }

        const p = playerRef.current;
        const speedMult = 1 + sim.strikesUsed * 0.16;

        // Handle active pickpocketing on center road
        const curCell = cellsRef.current[p.row * 5 + p.col];
        if (curCell && curCell.isRoad && curCell.hasPedestrian && pinchHeldRef.current) {
          if (curCell.pedState === 'looking') {
            triggerCaught('Người đi đường quay lại bắt quả tang!');
          } else {
            pinchProgressRef.current += dt * 1.15;
            if (pinchProgressRef.current >= 1) {
              pinchProgressRef.current = 0;
              pinchHeldRef.current = false;
              setPinching(false);
              audio.playStealSuccess();
              sim.pickCount += 1;
              const stolenLabel = curCell.pedItem?.shortLabel || 'món đồ';
              setHintText(`+1 ${stolenLabel} ngay giữa phố!`);
              sim.statusMessage = `Móc gọn ${stolenLabel.toLowerCase()}!`;
              sim.statusTone = 'success';
              setCells((prev) =>
                prev.map((c) =>
                  c.index === curCell.index
                    ? { ...c, hasPedestrian: false, pedItem: null, pedState: 'walking' }
                    : c
                )
              );
              addAlert(8.2, 'Móc túi giữa phố gây xôn xao!');
              checkWin();
            }
            setPinchProgress(pinchProgressRef.current);
          }
        } else if (pinchProgressRef.current > 0) {
          pinchProgressRef.current = Math.max(0, pinchProgressRef.current - dt * 2.1);
          setPinchProgress(pinchProgressRef.current);
        }

        // Update house hazards & pedestrian turn states + respawns
        sim.pedSpawnCooldown -= dt;
        const shouldSpawnPed = sim.pedSpawnCooldown <= 0;
        if (shouldSpawnPed) sim.pedSpawnCooldown = 3.2;

        const prevCells = cellsRef.current;
        const pendingAlerts: Array<{ delta: number; reason: string }> = [];
        let pendingCaught: string | null = null;
        let spawned = false;
        const roadEmpty = prevCells.filter((c) => c.isRoad && !c.hasPedestrian && !c.hasPothole);
        const pedCount = prevCells.filter((c) => c.isRoad && c.hasPedestrian).length;
        const spawnTargetIdx =
          shouldSpawnPed && pedCount < 3 && roadEmpty.length > 0
            ? roadEmpty[Math.floor(Math.random() * roadEmpty.length)].index
            : -1;

        const nextCells = prevCells.map((c) => {
          if (c.isRoad) {
            if (!c.hasPedestrian) {
              if (!spawned && c.index === spawnTargetIdx) {
                spawned = true;
                return {
                  ...c,
                  hasPedestrian: true,
                  pedItem: POCKET_ITEMS[Math.floor(Math.random() * POCKET_ITEMS.length)],
                  pedState: 'walking' as const,
                  pedTimer: 3 + Math.random() * 2.5,
                };
              }
              return c;
            }
            let nextT = c.pedTimer - dt * speedMult;
            let nextS = c.pedState;
            if (nextT <= 0) {
              if (c.pedState === 'walking') {
                nextS = 'warning';
                nextT = 0.9;
              } else if (c.pedState === 'warning') {
                nextS = 'looking';
                nextT = 1.1;
              } else {
                nextS = 'walking';
                nextT = 2.8 + Math.random() * 2.6;
              }
            }
            return { ...c, pedState: nextS, pedTimer: nextT };
          }

          if (c.hazard === 'none') return c;
          let nextTimer = c.hazardTimer - dt * speedMult;
          let nextPhase = c.hazardPhase;
          if (nextTimer <= 0) {
            if (c.hazardPhase === 'calm') {
              nextPhase = 'warn';
              nextTimer = 1.3;
            } else if (c.hazardPhase === 'warn') {
              nextPhase = 'active';
              nextTimer = 1.9;
              if (c.row === p.row && c.col === p.col) {
                if (c.hazard === 'light') {
                  pendingAlerts.push({ delta: 24, reason: `Đèn cảm biến nhà ${c.name} bật sáng!` });
                } else {
                  pendingCaught =
                    c.hazard === 'dog'
                      ? `Chó nhà ${c.name} đột ngột sủa!`
                      : `Người nhà ${c.name} mở cửa!`;
                }
              }
            } else {
              nextPhase = 'calm';
              nextTimer = 3.2 + Math.random() * 3.5;
            }
          }
          return { ...c, hazardPhase: nextPhase, hazardTimer: nextTimer };
        });

        cellsRef.current = nextCells;
        setCells(nextCells);
        pendingAlerts.forEach((a) => addAlert(a.delta, a.reason));
        if (pendingCaught) triggerCaught(pendingCaught);
      }

      onHudRef.current({
        alert: sim.alert,
        baselineAlert: getBaselineAlert(sim.strikesUsed),
        strikesLeft: Math.max(0, 3 - sim.strikesUsed),
        pickCount: sim.pickCount,
        slipperCount: sim.slipperCount,
        targetPick: goal.pick,
        targetSlippers: goal.slippers,
        elapsedSeconds: sim.elapsed,
        statusMessage: sim.statusMessage,
        statusTone: sim.statusTone,
        sirenTrigger: sim.sirenTrigger,
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [goal]);

  const curCell = cells[playerPos.row * 5 + playerPos.col];
  const canStealSlipper = Boolean(
    curCell && !curCell.isRoad && curCell.slipper && !curCell.slipperStolen
  );
  const canPickpocket = Boolean(curCell && curCell.isRoad && curCell.hasPedestrian);

  return (
    <div className="flex flex-col gap-3 w-full max-w-4xl mx-auto">
      <div
        className={`grid grid-cols-5 gap-1.5 sm:gap-2 p-2 sm:p-3 rounded-2xl border border-[#2F3E66] bg-[#091024] shadow-2xl ${
          shaking ? 'animate-shake' : ''
        }`}
      >
        {cells.map((cell) => {
          const isPlayer = cell.row === playerPos.row && cell.col === playerPos.col;
          const isAdjacent =
            Math.abs(cell.row - playerPos.row) + Math.abs(cell.col - playerPos.col) === 1;
          const isDanger = cell.hazardPhase === 'active' || cell.pedState === 'looking';
          const isWarn = cell.hazardPhase === 'warn' || cell.pedState === 'warning';

          let bg = cell.isRoad ? 'bg-[#1D2842]' : 'bg-[#141E38]';
          let border = cell.isRoad ? 'border-[#334155]' : 'border-[#253257]';
          if (isPlayer) {
            border = 'border-[#F4D35E] ring-2 ring-[#F4D35E]/40';
            bg = cell.isRoad ? 'bg-[#263559]' : 'bg-[#1E2B50]';
          } else if (isDanger) {
            border = 'border-[#E63946]';
            bg = 'bg-[#361B2A]';
          } else if (isWarn) {
            border = 'border-[#EE964B]';
            bg = 'bg-[#2B2437]';
          } else if (isAdjacent) {
            border = 'border-[#455B94] hover:border-[#F4D35E]/70';
          }

          return (
            <button
              key={cell.index}
              type="button"
              onClick={() => moveTo(cell.row, cell.col)}
              className={`relative flex flex-col items-center justify-between aspect-square rounded-xl border p-1 sm:p-1.5 transition-all duration-150 select-none overflow-hidden ${bg} ${border}`}
              title={cell.name}
            >
              {/* Top cue */}
              {cell.isRoad ? (
                <span className="absolute top-1 left-1/2 -translate-x-1/2 h-3 w-0.5 bg-[#F4D35E]/35 rounded-full" />
              ) : (
                <span
                  className="absolute top-0 left-0 right-0 h-1.5"
                  style={{ backgroundColor: cell.roofTone }}
                />
              )}

              {/* Hazard indicators on houses */}
              {!cell.isRoad && cell.hazard !== 'none' && (
                <span className="absolute top-2 left-1 z-10">
                  {cell.hazard === 'dog' && <GuardDogGlyph barking={isDanger} size={18} />}
                  {cell.hazard === 'light' && (
                    <Lightbulb
                      size={15}
                      className={isDanger ? 'text-[#F4D35E]' : isWarn ? 'text-[#EE964B]' : 'text-[#64748B]'}
                    />
                  )}
                  {cell.hazard === 'door' && (
                    <Eye
                      size={15}
                      className={isDanger ? 'text-[#E63946]' : isWarn ? 'text-[#EE964B]' : 'text-[#64748B]'}
                    />
                  )}
                </span>
              )}

              {/* Road pedestrian status badge */}
              {cell.isRoad && cell.hasPedestrian && (
                <span
                  className={`absolute top-1.5 right-1.5 text-[10px] font-bold ${
                    cell.pedState === 'looking'
                      ? 'text-[#E63946]'
                      : cell.pedState === 'warning'
                        ? 'text-[#F4D35E]'
                        : 'text-[#4ECDC4]'
                  }`}
                >
                  {cell.pedState === 'looking' ? '!!' : cell.pedState === 'warning' ? '?' : '●'}
                </span>
              )}

              {/* Center slot */}
              <div className="mt-2.5 flex flex-1 items-center justify-center relative">
                {isPlayer ? (
                  <div className="relative flex items-center justify-center">
                    <ThiefAvatar size={32} crouching={pinching} />
                    {canPickpocket && pinchProgress > 0 && (
                      <div className="absolute -bottom-2 h-1.5 w-10 rounded-full bg-[#0B132B] overflow-hidden border border-[#F4D35E]/50">
                        <div
                          className="h-full bg-[#4ECDC4]"
                          style={{ width: `${Math.min(100, pinchProgress * 100)}%` }}
                        />
                      </div>
                    )}
                  </div>
                ) : cell.isRoad ? (
                  cell.hasPedestrian && cell.pedItem ? (
                    <div className="flex flex-col items-center gap-0.5">
                      <PocketGlyph
                        kind={cell.pedItem.kind}
                        color={cell.pedItem.color}
                        accent={cell.pedItem.accent}
                        size={24}
                      />
                    </div>
                  ) : cell.hasPothole ? (
                    <span className="h-4 w-7 rounded-full bg-[#070B19] border border-[#334155]" />
                  ) : (
                    <span className="h-5 w-0.5 rounded-full bg-[#F4D35E]/20" />
                  )
                ) : cell.slipper && !cell.slipperStolen ? (
                  <SlipperGlyph
                    kind={cell.slipper.kind}
                    color={cell.slipper.color}
                    accent={cell.slipper.accent}
                    size={26}
                  />
                ) : (
                  <span className="text-[10px] text-[#475569]">—</span>
                )}
              </div>

              {/* Label */}
              <span
                className={`w-full truncate text-center text-[8px] sm:text-[10px] font-medium leading-tight ${
                  cell.isRoad ? 'text-[#F4D35E]/80' : 'text-[#CBD5E1]'
                }`}
              >
                {cell.isRoad ? 'Đường giữa' : cell.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hybrid control bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 rounded-xl bg-[#1C2541]/85 border border-[#2F3E66] px-4 py-2.5">
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="truncate text-xs sm:text-sm font-medium text-[#F8FAFC]">{hintText}</p>
          <p className="text-[11px] text-[#94A3B8]">
            Cột giữa là phố móc túi (giữ nút hoặc Space) · Hai bên là nhà trộm dép
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canPickpocket ? (
            <button
              type="button"
              onPointerDown={() => {
                audio.unlock();
                pinchHeldRef.current = true;
                setPinching(true);
              }}
              onPointerUp={() => {
                pinchHeldRef.current = false;
                setPinching(false);
              }}
              onPointerLeave={() => {
                pinchHeldRef.current = false;
                setPinching(false);
              }}
              onPointerCancel={() => {
                pinchHeldRef.current = false;
                setPinching(false);
              }}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs sm:text-sm font-semibold select-none transition-all ${
                pinching
                  ? 'bg-[#4ECDC4] text-[#0B132B] scale-95'
                  : 'bg-[#F4D35E] text-[#0B132B] hover:bg-[#f7dc7a]'
              }`}
            >
              <Hand size={16} />
              <span>Giữ móc túi</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!canStealSlipper}
              onClick={() => stealSlipperAt(playerPos.row, playerPos.col)}
              className={`whitespace-nowrap rounded-lg px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all ${
                canStealSlipper
                  ? 'bg-[#F4D35E] text-[#0B132B] hover:bg-[#f7dc7a]'
                  : 'bg-[#243154] text-[#64748B] cursor-not-allowed'
              }`}
            >
              {canStealSlipper ? 'Nhặt dép' : 'Di chuyển tìm mục tiêu'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
