import React, { useEffect, useRef, useState } from 'react';
import { audio } from '../game/audio';
import {
  getBaselineAlert,
  getSensitivityMultiplier,
  POCKET_ITEMS,
} from '../game/data';
import { HudSnapshot, PocketItem } from '../game/types';

interface Mode18GameProps {
  goalCount: number;
  paused: boolean;
  onHudUpdate: (hud: HudSnapshot) => void;
  onFinish: (stats: {
    won: boolean;
    pickCount: number;
    strikesUsed: number;
    maxAlert: number;
    elapsedSeconds: number;
    reason: string;
  }) => void;
}

interface Pedestrian {
  id: number;
  lane: number; // 0, 1, 2
  x: number; // normalized 0..1000
  speed: number;
  dir: 1 | -1;
  shirtColor: string;
  item: PocketItem;
  stolen: boolean;
  turnState: 'walking' | 'warning' | 'looking';
  turnTimer: number;
  nextTurnIn: number;
  pinchProgress: number; // 0..1
  bobPhase: number;
}

interface Obstacle {
  id: number;
  lane: number;
  x: number;
  kind: 'pothole' | 'barrier';
  hitCooldown: number;
}

interface Motorbike {
  id: number;
  lane: number;
  x: number;
  dir: 1 | -1;
  speed: number;
  honked: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  text?: string;
  color: string;
}

const WORLD_W = 1000;
const WORLD_H = 560;
const LANE_Y = [275, 365, 458];
const SHIRT_COLORS = ['#3A506B', '#5C4D7D', '#2A6F6A', '#7A4E48', '#4A6FA5', '#6B5B4B'];

export default function Mode18Game({
  goalCount,
  paused,
  onHudUpdate,
  onFinish,
}: Mode18GameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [touchHint, setTouchHint] = useState<'idle' | 'pinching'>('idle');
  const [recentLoot, setRecentLoot] = useState<string | null>(null);

  // Game state stored in ref for 60fps loop
  const stateRef = useRef({
    alert: 0,
    maxAlert: 0,
    strikesUsed: 0,
    pickCount: 0,
    elapsed: 0,
    playerX: 480,
    playerLane: 1,
    targetPlayerX: 480,
    targetPlayerLane: 1,
    cameraX: 500,
    cameraDir: 1,
    cameraSpeed: 105,
    activePedId: null as number | null,
    activePointers: new Map<number, { x: number; y: number }>(),
    spaceHeld: false,
    zHeld: false,
    xHeld: false,
    pedestrians: [] as Pedestrian[],
    obstacles: [] as Obstacle[],
    bikes: [] as Motorbike[],
    particles: [] as Particle[],
    nextId: 1,
    bikeTimer: 5.2,
    spawnPedTimer: 0.4,
    obstacleCooldown: 0,
    invulnTimer: 0,
    statusMessage: 'Di chuyển gần người đi đường rồi giữ 2 ngón (hoặc click giữ) vào vùng túi sáng',
    statusTone: 'neutral' as HudSnapshot['statusTone'],
    sirenTrigger: 0,
    finished: false,
    keys: new Set<string>(),
    lastHudPush: 0,
    moths: Array.from({ length: 12 }, (_, i) => ({
      x: (i * 93) % WORLD_W,
      y: 70 + (i * 37) % 140,
      phase: i * 1.1,
    })),
  });

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const onHudRef = useRef(onHudUpdate);
  onHudRef.current = onHudUpdate;

  useEffect(() => {
    const st = stateRef.current;

    const spawnPedestrian = (initialX?: number) => {
      const lane = Math.floor(Math.random() * 3);
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      const x = initialX !== undefined ? initialX : dir === 1 ? -70 : WORLD_W + 70;
      const item = POCKET_ITEMS[Math.floor(Math.random() * POCKET_ITEMS.length)];
      st.pedestrians.push({
        id: st.nextId++,
        lane,
        x,
        speed: 44 + Math.random() * 32 + (goalCount >= 12 ? 12 : 0),
        dir,
        shirtColor: SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)],
        item,
        stolen: false,
        turnState: 'walking',
        turnTimer: 0,
        nextTurnIn: 3.4 + Math.random() * 3.8,
        pinchProgress: 0,
        bobPhase: Math.random() * Math.PI * 2,
      });
    };

    const spawnObstacle = (x: number, lane: number) => {
      st.obstacles.push({
        id: st.nextId++,
        lane,
        x,
        kind: Math.random() > 0.45 ? 'pothole' : 'barrier',
        hitCooldown: 0,
      });
    };

    // Initial street population
    st.pedestrians = [];
    st.obstacles = [];
    st.bikes = [];
    st.particles = [];
    spawnPedestrian(210);
    spawnPedestrian(520);
    spawnPedestrian(760);
    spawnPedestrian(350);
    spawnObstacle(310, 0);
    spawnObstacle(660, 2);

    const triggerCaught = (reason: string) => {
      if (st.finished || st.invulnTimer > 0) return;
      st.strikesUsed += 1;
      st.sirenTrigger += 1;
      st.invulnTimer = 1.9;
      st.activePedId = null;
      st.spaceHeld = false;
      audio.playSiren();
      st.statusMessage = `${reason} (Cảnh giác nền tăng lên ${getBaselineAlert(st.strikesUsed)}%)`;
      st.statusTone = 'danger';

      // Clear active pinch progress
      st.pedestrians.forEach((p) => {
        p.pinchProgress = 0;
      });

      if (st.strikesUsed >= 3) {
        st.finished = true;
        onFinishRef.current({
          won: false,
          pickCount: st.pickCount,
          strikesUsed: st.strikesUsed,
          maxAlert: Math.round(st.maxAlert),
          elapsedSeconds: st.elapsed,
          reason,
        });
      } else {
        st.alert = Math.max(getBaselineAlert(st.strikesUsed), st.alert * 0.4);
      }
    };

    const addAlert = (delta: number, reasonOnFull: string) => {
      if (st.finished) return;
      const mult = getSensitivityMultiplier(st.strikesUsed);
      st.alert = Math.min(100, st.alert + delta * mult);
      if (st.alert > st.maxAlert) st.maxAlert = st.alert;
      if (st.alert >= 100) {
        triggerCaught(reasonOnFull);
      }
    };

    const finishSteal = (ped: Pedestrian) => {
      ped.stolen = true;
      ped.pinchProgress = 0;
      st.activePedId = null;
      st.pickCount += 1;
      audio.playStealSuccess();
      setRecentLoot(ped.item.name);
      setTimeout(() => setRecentLoot(null), 1500);

      st.particles.push({
        x: ped.x,
        y: LANE_Y[ped.lane] - 58,
        vx: 0,
        vy: -36,
        life: 1.15,
        maxLife: 1.15,
        text: `+1 ${ped.item.shortLabel}`,
        color: '#F4D35E',
      });

      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI * 2 * i) / 8;
        st.particles.push({
          x: ped.x + ped.dir * -10,
          y: LANE_Y[ped.lane] - 26,
          vx: Math.cos(ang) * 58,
          vy: Math.sin(ang) * 42 - 12,
          life: 0.45,
          maxLife: 0.45,
          color: i % 2 === 0 ? '#F4D35E' : '#4ECDC4',
        });
      }

      addAlert(7.5, 'Móc quá tay làm dân phố nghi ngờ!');
      st.statusMessage = `Đã rút gọn ${ped.item.name.toLowerCase()}!`;
      st.statusTone = 'success';

      if (st.pickCount >= goalCount && !st.finished) {
        st.finished = true;
        onFinishRef.current({
          won: true,
          pickCount: st.pickCount,
          strikesUsed: st.strikesUsed,
          maxAlert: Math.round(st.maxAlert),
          elapsedSeconds: st.elapsed,
          reason: 'Hoàn thành phi vụ móc túi phố đêm!',
        });
      }
    };

    const getCanvasWorldCoords = (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * WORLD_W,
        y: ((clientY - rect.top) / rect.height) * WORLD_H,
      };
    };

    const findNearestTargetPed = (wx: number, wy: number) => {
      let best: Pedestrian | null = null;
      let bestDist = 115;
      for (const ped of st.pedestrians) {
        if (ped.stolen) continue;
        const py = LANE_Y[ped.lane] - 24;
        const d = Math.hypot(wx - ped.x, wy - py);
        if (d < bestDist) {
          bestDist = d;
          best = ped;
        }
      }
      return best;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (pausedRef.current || st.finished) return;
      audio.unlock();
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.setPointerCapture?.(e.pointerId);
      const pt = getCanvasWorldCoords(e.clientX, e.clientY);
      st.activePointers.set(e.pointerId, pt);

      const target = findNearestTargetPed(pt.x, pt.y);
      if (target) {
        st.activePedId = target.id;
        st.targetPlayerX = Math.max(46, Math.min(WORLD_W - 46, target.x - target.dir * 34));
        st.targetPlayerLane = target.lane;
        setTouchHint('pinching');
      } else {
        // Move thief toward clicked point on street
        st.targetPlayerX = Math.max(46, Math.min(WORLD_W - 46, pt.x));
        let closestLane = 0;
        let minLD = Infinity;
        LANE_Y.forEach((ly, idx) => {
          const d = Math.abs(pt.y - ly);
          if (d < minLD) {
            minLD = d;
            closestLane = idx;
          }
        });
        st.targetPlayerLane = closestLane;
        audio.playFootstep();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!st.activePointers.has(e.pointerId)) return;
      const pt = getCanvasWorldCoords(e.clientX, e.clientY);
      st.activePointers.set(e.pointerId, pt);
      if (st.activePedId === null && e.buttons > 0) {
        st.targetPlayerX = Math.max(46, Math.min(WORLD_W - 46, pt.x));
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      st.activePointers.delete(e.pointerId);
      if (st.activePointers.size === 0) {
        st.activePedId = null;
        setTouchHint('idle');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', ' '].includes(e.key)) {
        e.preventDefault();
      }
      st.keys.add(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Enter') {
        st.spaceHeld = true;
        setTouchHint('pinching');
      }
      if (e.key.toLowerCase() === 'z') st.zHeld = true;
      if (e.key.toLowerCase() === 'x') st.xHeld = true;
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        st.targetPlayerLane = Math.max(0, st.targetPlayerLane - 1);
        audio.playFootstep();
      }
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        st.targetPlayerLane = Math.min(2, st.targetPlayerLane + 1);
        audio.playFootstep();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      st.keys.delete(e.key.toLowerCase());
      if (e.key === ' ' || e.key === 'Enter') {
        st.spaceHeld = false;
        if (st.activePointers.size === 0) setTouchHint('idle');
      }
      if (e.key.toLowerCase() === 'z') st.zHeld = false;
      if (e.key.toLowerCase() === 'x') st.xHeld = false;
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let rafId = 0;
    let lastTime = performance.now();

    const drawScene = (ctx: CanvasRenderingContext2D, t: number) => {
      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 240);
      skyGrad.addColorStop(0, '#070C1D');
      skyGrad.addColorStop(0.55, '#0B132B');
      skyGrad.addColorStop(1, '#1C2541');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Crescent moon & glow
      ctx.save();
      const moonGrad = ctx.createRadialGradient(845, 72, 6, 845, 72, 76);
      moonGrad.addColorStop(0, 'rgba(244,211,94,0.34)');
      moonGrad.addColorStop(1, 'rgba(244,211,94,0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(845, 72, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4D35E';
      ctx.beginPath();
      ctx.arc(845, 72, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#091024';
      ctx.beginPath();
      ctx.arc(854, 66, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Vietnamese old quarter shophouses silhouette
      const houseWidths = [95, 110, 88, 125, 102, 96, 118, 100, 92, 110];
      let hx = 0;
      houseWidths.forEach((w, idx) => {
        const hh = 96 + (idx % 3) * 20;
        ctx.fillStyle = idx % 2 === 0 ? '#111A33' : '#16203D';
        ctx.fillRect(hx, 224 - hh, w - 3, hh);
        // Slanted tile roof
        ctx.fillStyle = idx % 3 === 0 ? '#3A2628' : '#26304B';
        ctx.beginPath();
        ctx.moveTo(hx - 4, 224 - hh + 4);
        ctx.lineTo(hx + w / 2 - 2, 224 - hh - 16);
        ctx.lineTo(hx + w + 1, 224 - hh + 4);
        ctx.closePath();
        ctx.fill();

        // Warm glowing windows
        if (idx % 2 === 0) {
          ctx.fillStyle = 'rgba(244, 211, 94, 0.28)';
          ctx.fillRect(hx + 16, 224 - hh + 24, 18, 22);
          ctx.fillRect(hx + w - 40, 224 - hh + 24, 18, 22);
        }
        // Shutter door
        ctx.fillStyle = '#0B132B';
        ctx.fillRect(hx + w / 2 - 17, 178, 30, 46);
        // Mini red/gold signboard
        ctx.fillStyle = idx % 3 === 1 ? '#EE964B' : '#F4D35E';
        ctx.globalAlpha = 0.22;
        ctx.fillRect(hx + 12, 158, w - 28, 11);
        ctx.globalAlpha = 1;
        hx += w;
      });

      // Sidewalk & Cobblestone street
      const roadGrad = ctx.createLinearGradient(0, 224, 0, WORLD_H);
      roadGrad.addColorStop(0, '#222E4D');
      roadGrad.addColorStop(0.14, '#18223D');
      roadGrad.addColorStop(1, '#0F172D');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, 224, WORLD_W, WORLD_H - 224);

      // Curb line
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 224, WORLD_W, 8);

      // Subtle dashed lane markings
      ctx.strokeStyle = 'rgba(244, 211, 94, 0.16)';
      ctx.setLineDash([28, 26]);
      ctx.lineWidth = 2;
      [322, 412].forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(WORLD_W, ly);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Warm hanging streetlamps along sidewalk
      [150, 495, 835].forEach((lx) => {
        // Pole
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(lx - 3, 98, 6, 130);
        ctx.fillRect(lx - 3, 98, 26, 5);
        // Bulb glow cone
        const cone = ctx.createLinearGradient(lx + 18, 108, lx + 18, 360);
        cone.addColorStop(0, 'rgba(244, 211, 94, 0.25)');
        cone.addColorStop(0.55, 'rgba(238, 150, 75, 0.08)');
        cone.addColorStop(1, 'rgba(244, 211, 94, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx + 12, 106);
        ctx.lineTo(lx + 145, 390);
        ctx.lineTo(lx - 110, 390);
        ctx.closePath();
        ctx.fill();
        // Ground ellipse
        const pool = ctx.createRadialGradient(lx + 18, 300, 10, lx + 18, 300, 115);
        pool.addColorStop(0, 'rgba(244,211,94,0.16)');
        pool.addColorStop(1, 'rgba(244,211,94,0)');
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.ellipse(lx + 18, 300, 115, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        // Bulb
        ctx.fillStyle = '#F4D35E';
        ctx.beginPath();
        ctx.arc(lx + 18, 106, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Security camera sweeping cone
      ctx.save();
      const camAnchorX = 500;
      const camAnchorY = 128;
      ctx.fillStyle = '#334155';
      ctx.fillRect(camAnchorX - 10, camAnchorY - 8, 20, 12);
      const beamGrad = ctx.createLinearGradient(camAnchorX, camAnchorY, st.cameraX, 510);
      beamGrad.addColorStop(0, 'rgba(230, 57, 70, 0.32)');
      beamGrad.addColorStop(0.7, 'rgba(238, 150, 75, 0.14)');
      beamGrad.addColorStop(1, 'rgba(238, 150, 75, 0.02)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(camAnchorX, camAnchorY);
      ctx.lineTo(st.cameraX - 72, 540);
      ctx.lineTo(st.cameraX + 72, 540);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.arc(camAnchorX, camAnchorY - 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Moths around streetlamps
      st.moths.forEach((m) => {
        const mx = m.x + Math.sin(t * 2 + m.phase) * 14;
        const my = m.y + Math.cos(t * 2.5 + m.phase) * 8;
        ctx.fillStyle = 'rgba(244,211,94,0.55)';
        ctx.beginPath();
        ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Obstacles (potholes & barriers)
      st.obstacles.forEach((ob) => {
        const oy = LANE_Y[ob.lane] + 10;
        if (ob.kind === 'pothole') {
          ctx.fillStyle = '#070B19';
          ctx.beginPath();
          ctx.ellipse(ob.x, oy, 28, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          // Road barrier
          ctx.fillStyle = '#EE964B';
          ctx.fillRect(ob.x - 24, oy - 20, 48, 14);
          ctx.fillStyle = '#0B132B';
          ctx.fillRect(ob.x - 14, oy - 20, 8, 14);
          ctx.fillRect(ob.x + 6, oy - 20, 8, 14);
          ctx.fillStyle = '#64748B';
          ctx.fillRect(ob.x - 18, oy - 6, 4, 14);
          ctx.fillRect(ob.x + 14, oy - 6, 4, 14);
        }
      });

      // Depth-sorted entities by lane
      for (let lane = 0; lane < 3; lane++) {
        // Pedestrians on this lane
        st.pedestrians
          .filter((p) => p.lane === lane)
          .forEach((ped) => {
            const py = LANE_Y[lane] + Math.sin(ped.bobPhase) * 3;
            // Ground shadow
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath();
            ctx.ellipse(ped.x, LANE_Y[lane] + 16, 20, 6, 0, 0, Math.PI * 2);
            ctx.fill();

            // Legs
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(ped.x - 8, py - 4, 6, 18);
            ctx.fillRect(ped.x + 2, py - 4, 6, 18);

            // Body / shirt
            ctx.fillStyle = ped.shirtColor;
            ctx.beginPath();
            ctx.roundRect(ped.x - 14, py - 38, 28, 36, 9);
            ctx.fill();

            // Head
            ctx.fillStyle = '#E8C5A0';
            ctx.beginPath();
            ctx.arc(ped.x, py - 50, 11, 0, Math.PI * 2);
            ctx.fill();
            // Hair
            ctx.fillStyle = '#141B2D';
            ctx.beginPath();
            ctx.arc(ped.x, py - 53, 11.2, Math.PI, Math.PI * 2);
            ctx.fill();

            // Facing eyes when looking back!
            if (ped.turnState === 'looking') {
              ctx.fillStyle = '#E63946';
              ctx.beginPath();
              ctx.arc(ped.x - 4, py - 49, 2.2, 0, Math.PI * 2);
              ctx.arc(ped.x + 4, py - 49, 2.2, 0, Math.PI * 2);
              ctx.fill();
              // Alert ring behind head
              ctx.fillStyle = '#E63946';
              ctx.font = 'bold 20px system-ui';
              ctx.textAlign = 'center';
              ctx.fillText('!!', ped.x, py - 70);
            } else if (ped.turnState === 'warning') {
              ctx.fillStyle = '#F4D35E';
              ctx.font = 'bold 18px system-ui';
              ctx.textAlign = 'center';
              ctx.fillText('?', ped.x, py - 70);
            }

            // Glowing pocket target if not stolen
            if (!ped.stolen) {
              const pocketX = ped.x - ped.dir * 16;
              const pocketY = py - 18;
              const pulse = 1 + Math.sin(t * 7 + ped.id) * 0.14;
              const active = ped.pinchProgress > 0;

              ctx.save();
              // Outer dual-finger pinch rings
              ctx.strokeStyle =
                ped.turnState === 'looking'
                  ? '#E63946'
                  : ped.turnState === 'warning'
                    ? '#EE964B'
                    : '#F4D35E';
              ctx.lineWidth = active ? 3 : 2;
              ctx.beginPath();
              ctx.arc(pocketX, pocketY, 17 * pulse, 0, Math.PI * 2);
              ctx.stroke();

              // Virtual 2-finger pinch dots converging while holding
              const spread = active ? 22 * (1 - ped.pinchProgress * 0.72) : 22;
              ctx.fillStyle = active ? '#4ECDC4' : 'rgba(244,211,94,0.85)';
              ctx.beginPath();
              ctx.arc(pocketX - spread, pocketY - 4, 4.2, 0, Math.PI * 2);
              ctx.arc(pocketX + spread, pocketY + 4, 4.2, 0, Math.PI * 2);
              ctx.fill();

              // Progress arc
              if (ped.pinchProgress > 0) {
                ctx.strokeStyle = '#4ECDC4';
                ctx.lineWidth = 4.5;
                ctx.beginPath();
                ctx.arc(
                  pocketX,
                  pocketY,
                  23,
                  -Math.PI / 2,
                  -Math.PI / 2 + Math.PI * 2 * ped.pinchProgress
                );
                ctx.stroke();
              }

              // Item dot icon inside pocket
              ctx.fillStyle = ped.item.color;
              ctx.beginPath();
              ctx.arc(pocketX, pocketY, 6.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          });

        // Player thief on this lane
        if (st.playerLane === lane) {
          const px = st.playerX;
          const py = LANE_Y[lane];
          ctx.save();
          if (st.invulnTimer > 0 && Math.floor(t * 14) % 2 === 0) {
            ctx.globalAlpha = 0.55;
          }
          // Ground shadow
          ctx.fillStyle = 'rgba(244, 211, 94, 0.22)';
          ctx.beginPath();
          ctx.ellipse(px, py + 17, 25, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          // Cloak
          ctx.fillStyle = '#0B132B';
          ctx.strokeStyle = '#F4D35E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px - 17, py + 12);
          ctx.quadraticCurveTo(px, py - 42, px + 17, py + 12);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Warm scarf
          ctx.fillStyle = '#EE964B';
          ctx.fillRect(px - 9, py - 24, 18, 6);
          // Head
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(px, py - 34, 11, 0, Math.PI * 2);
          ctx.fill();
          // Glowing eyes
          ctx.fillStyle = '#F4D35E';
          ctx.beginPath();
          ctx.ellipse(px - 4, py - 33, 2.5, 1.7, 0, 0, Math.PI * 2);
          ctx.ellipse(px + 4, py - 33, 2.5, 1.7, 0, 0, Math.PI * 2);
          ctx.fill();
          // Conical hat (Nón lá)
          ctx.fillStyle = '#1C2541';
          ctx.strokeStyle = '#F4D35E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px - 24, py - 38);
          ctx.lineTo(px, py - 60);
          ctx.lineTo(px + 24, py - 38);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Motorbikes zipping across this lane
        st.bikes
          .filter((b) => b.lane === lane)
          .forEach((b) => {
            const by = LANE_Y[lane] + 4;
            ctx.save();
            // Headlight beam
            const hl = ctx.createLinearGradient(
              b.x,
              by - 12,
              b.x + b.dir * 160,
              by - 12
            );
            hl.addColorStop(0, 'rgba(244,211,94,0.48)');
            hl.addColorStop(1, 'rgba(244,211,94,0)');
            ctx.fillStyle = hl;
            ctx.beginPath();
            ctx.moveTo(b.x + b.dir * 14, by - 16);
            ctx.lineTo(b.x + b.dir * 165, by - 46);
            ctx.lineTo(b.x + b.dir * 165, by + 20);
            ctx.closePath();
            ctx.fill();

            // Wheels
            ctx.fillStyle = '#070B19';
            ctx.beginPath();
            ctx.arc(b.x - 18, by + 8, 9, 0, Math.PI * 2);
            ctx.arc(b.x + 18, by + 8, 9, 0, Math.PI * 2);
            ctx.fill();
            // Body
            ctx.fillStyle = '#E63946';
            ctx.beginPath();
            ctx.roundRect(b.x - 22, by - 14, 44, 18, 6);
            ctx.fill();
            // Rider silhouette
            ctx.fillStyle = '#1E293B';
            ctx.fillRect(b.x - 9, by - 36, 18, 24);
            ctx.fillStyle = '#F4D35E';
            ctx.beginPath();
            ctx.arc(b.x, by - 43, 9, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
      }

      // Floating particles / loot popups
      st.particles.forEach((pt) => {
        const alpha = Math.max(0, pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        if (pt.text) {
          ctx.font = '700 18px "Be Vietnam Pro", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#0B132B';
          ctx.fillText(pt.text, pt.x + 1, pt.y + 1);
          ctx.fillStyle = pt.color;
          ctx.fillText(pt.text, pt.x, pt.y);
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current && !st.finished) {
        st.elapsed += dt;
        if (st.invulnTimer > 0) st.invulnTimer -= dt;
        if (st.obstacleCooldown > 0) st.obstacleCooldown -= dt;

        // Keyboard smooth horizontal movement
        const moveSpeed = 290;
        if (st.keys.has('arrowleft') || st.keys.has('a')) {
          st.targetPlayerX = Math.max(46, st.targetPlayerX - moveSpeed * dt);
        }
        if (st.keys.has('arrowright') || st.keys.has('d')) {
          st.targetPlayerX = Math.min(WORLD_W - 46, st.targetPlayerX + moveSpeed * dt);
        }

        // Smooth interpolation for player
        st.playerX += (st.targetPlayerX - st.playerX) * Math.min(1, dt * 11);
        st.playerLane = st.targetPlayerLane;

        // Sweeping camera
        const camMult = 1 + (st.strikesUsed * 0.16);
        st.cameraX += st.cameraDir * st.cameraSpeed * camMult * dt;
        if (st.cameraX > 890) {
          st.cameraX = 890;
          st.cameraDir = -1;
        } else if (st.cameraX < 110) {
          st.cameraX = 110;
          st.cameraDir = 1;
        }

        // Spawn pedestrians steadily
        st.spawnPedTimer -= dt;
        if (st.spawnPedTimer <= 0 && st.pedestrians.length < 6) {
          spawnPedestrian();
          st.spawnPedTimer = 1.65 + Math.random() * 1.4;
        }

        // Spawn motorbikes occasionally
        st.bikeTimer -= dt;
        if (st.bikeTimer <= 0) {
          const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
          st.bikes.push({
            id: st.nextId++,
            lane: Math.floor(Math.random() * 3),
            x: dir === 1 ? -90 : WORLD_W + 90,
            dir,
            speed: 370 + Math.random() * 110,
            honked: false,
          });
          st.bikeTimer = 6.2 + Math.random() * 4;
        }

        // Update motorbikes
        st.bikes = st.bikes.filter((b) => {
          b.x += b.dir * b.speed * dt;
          if (!b.honked && b.x > 160 && b.x < 840) {
            b.honked = true;
            audio.playMotorbikeHonk();
          }
          if (
            b.lane === st.playerLane &&
            Math.abs(b.x - st.playerX) < 42 &&
            st.obstacleCooldown <= 0
          ) {
            st.obstacleCooldown = 1.2;
            audio.playHazardBump();
            addAlert(18, 'Giật mình vì xe máy bấm còi sát sườn!');
            st.statusMessage = 'Suýt đụng xe máy chạy ẩu!';
            st.statusTone = 'warn';
          }
          return b.x > -140 && b.x < WORLD_W + 140;
        });

        // Obstacle collision check
        st.obstacles.forEach((ob) => {
          if (ob.hitCooldown > 0) ob.hitCooldown -= dt;
          if (
            ob.lane === st.playerLane &&
            Math.abs(ob.x - st.playerX) < 30 &&
            ob.hitCooldown <= 0
          ) {
            ob.hitCooldown = 1.8;
            audio.playHazardBump();
            addAlert(14, ob.kind === 'pothole' ? 'Vấp ổ gà té cái rầm!' : 'Va vào rào chắn gây tiếng động!');
            st.statusMessage = ob.kind === 'pothole' ? 'Coi chừng ổ gà!' : 'Đụng trúng rào chắn!';
            st.statusTone = 'warn';
          }
        });

        // Pickpocketing logic
        const isPinchingKey = st.spaceHeld || (st.zHeld && st.xHeld);
        const isMultiTouch = st.activePointers.size >= 2;
        const holding = st.activePedId !== null || isPinchingKey;

        let pinchTarget: Pedestrian | undefined;
        if (st.activePedId !== null) {
          pinchTarget = st.pedestrians.find((p) => p.id === st.activePedId && !p.stolen);
        } else if (isPinchingKey) {
          pinchTarget = st.pedestrians.find(
            (p) =>
              !p.stolen &&
              p.lane === st.playerLane &&
              Math.abs(p.x - st.playerX) < 105
          );
        }

        // Update pedestrians
        st.pedestrians = st.pedestrians.filter((ped) => {
          if (ped.turnState === 'walking') {
            ped.x += ped.dir * ped.speed * dt;
            ped.bobPhase += dt * 7;
            ped.nextTurnIn -= dt;
            if (ped.nextTurnIn <= 0 && ped.x > 110 && ped.x < WORLD_W - 110) {
              ped.turnState = 'warning';
              ped.turnTimer = 0.85;
            }
          } else if (ped.turnState === 'warning') {
            ped.turnTimer -= dt;
            if (ped.turnTimer <= 0) {
              ped.turnState = 'looking';
              ped.turnTimer = 1.05;
            }
          } else if (ped.turnState === 'looking') {
            ped.turnTimer -= dt;
            if (ped.turnTimer <= 0) {
              ped.turnState = 'walking';
              ped.nextTurnIn = 3.5 + Math.random() * 3.8;
            }
          }

          if (pinchTarget && ped.id === pinchTarget.id && holding) {
            if (ped.turnState === 'looking') {
              triggerCaught('Chủ ví quay lại đúng lúc tay còn trong túi!');
              return true;
            }

            // Camera beam check while stealing
            if (Math.abs(st.playerX - st.cameraX) < 58) {
              addAlert(36 * dt, 'Camera an ninh quét trúng pha móc túi!');
              st.statusMessage = 'Đang nằm trong tia camera!';
              st.statusTone = 'danger';
            }

            const speedBoost = isMultiTouch || (st.zHeld && st.xHeld) ? 1.38 : 1.02;
            ped.pinchProgress += dt * 0.92 * speedBoost;
            if (ped.pinchProgress >= 1) {
              finishSteal(ped);
            }
          } else {
            ped.pinchProgress = Math.max(0, ped.pinchProgress - dt * 1.6);
          }

          return ped.x > -120 && ped.x < WORLD_W + 120;
        });

        // Subtle alert decay down to current baseline floor
        const floor = getBaselineAlert(st.strikesUsed);
        if (st.alert > floor) {
          st.alert = Math.max(floor, st.alert - dt * 2.4);
        }

        // Particles
        st.particles = st.particles.filter((pt) => {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
          return pt.life > 0;
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) drawScene(ctx, now / 1000);
      }

      if (now - st.lastHudPush > 90) {
        st.lastHudPush = now;
        onHudRef.current({
          alert: st.alert,
          baselineAlert: getBaselineAlert(st.strikesUsed),
          strikesLeft: Math.max(0, 3 - st.strikesUsed),
          pickCount: st.pickCount,
          slipperCount: 0,
          targetPick: goalCount,
          targetSlippers: 0,
          elapsedSeconds: st.elapsed,
          statusMessage: st.statusMessage,
          statusTone: st.statusTone,
          sirenTrigger: st.sirenTrigger,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (canvas) {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
      }
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [goalCount]);

  return (
    <div className="flex flex-col gap-3 w-full max-w-5xl mx-auto">
      <div className="relative w-full overflow-hidden rounded-2xl border border-[#2F3E66] bg-[#070C1D] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={WORLD_W}
          height={WORLD_H}
          className="block w-full aspect-[1000/560] touch-none select-none cursor-crosshair"
        />
        {recentLoot && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-lg bg-[#0B132B]/90 border border-[#F4D35E]/60 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#F4D35E] shadow-lg">
            Vừa thu được: {recentLoot}
          </div>
        )}
      </div>

      {/* Tactile dual-finger / action control strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl bg-[#1C2541]/80 border border-[#2F3E66] px-4 py-3 text-xs sm:text-sm text-[#CBD5E1]">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="font-semibold text-[#F4D35E]">Mẹo 2 ngón:</span>
          <span>
            {touchHint === 'pinching'
              ? 'Đang kẹp túi! Buông ra ngay nếu thấy dấu ? hoặc !!'
              : 'Chạm giữ 2 ngón (nhanh hơn) hoặc click giữ vào vòng tròn sáng · Phím mũi tên / Space'}
          </span>
        </div>
        <button
          type="button"
          onPointerDown={() => {
            audio.unlock();
            stateRef.current.spaceHeld = true;
            setTouchHint('pinching');
          }}
          onPointerUp={() => {
            stateRef.current.spaceHeld = false;
            setTouchHint('idle');
          }}
          onPointerLeave={() => {
            stateRef.current.spaceHeld = false;
            setTouchHint('idle');
          }}
          onPointerCancel={() => {
            stateRef.current.spaceHeld = false;
            setTouchHint('idle');
          }}
          className={`shrink-0 whitespace-nowrap rounded-lg px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all select-none ${
            touchHint === 'pinching'
              ? 'bg-[#4ECDC4] text-[#0B132B] scale-95'
              : 'bg-[#F4D35E] text-[#0B132B] hover:bg-[#f7dc7a]'
          }`}
        >
          Giữ để móc túi
        </button>
      </div>
    </div>
  );
}
