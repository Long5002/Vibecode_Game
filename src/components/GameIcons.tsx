import React from 'react';
import { PocketItem, SlipperItem } from '../game/types';

export function SlipperGlyph({
  kind,
  color,
  accent,
  size = 28,
}: {
  kind: SlipperItem['kind'];
  color: string;
  accent: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      {/* Left slipper */}
      <g transform="rotate(-10 13 20)">
        <rect x="6" y="7" width="11" height="24" rx="5.5" fill={color} stroke="#0B132B" strokeWidth="1.5" />
        {kind === 'toong' && (
          <>
            <circle cx="10" cy="13" r="1.1" fill={accent} />
            <circle cx="13.5" cy="13" r="1.1" fill={accent} />
            <circle cx="11.7" cy="17" r="1.1" fill={accent} />
            <path d="M6.5 19h10" stroke={accent} strokeWidth="3.5" />
          </>
        )}
        {kind === 'lao' && (
          <path d="M8 21l3.5-8 3.5 8" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {kind === 'sneaker' && (
          <>
            <path d="M6.5 17h10v6h-10z" fill={accent} opacity="0.85" />
            <path d="M9 13h5M9 16h5" stroke="#0B132B" strokeWidth="1.2" strokeLinecap="round" />
          </>
        )}
        {kind === 'quaihau' && (
          <>
            <path d="M6.5 14h10M6.5 23h10" stroke={accent} strokeWidth="2.6" />
          </>
        )}
        {kind === 'camap' && (
          <>
            <path d="M7 11l4.5-3 4.5 3" stroke={color} strokeWidth="2" />
            <path d="M8 17l3.5 2 3.5-2" stroke={accent} strokeWidth="2" />
            <circle cx="9.5" cy="14" r="1" fill="#0B132B" />
            <circle cx="14" cy="14" r="1" fill="#0B132B" />
          </>
        )}
        {kind === 'bong' && (
          <rect x="6.5" y="13" width="10" height="8" rx="3" fill={accent} opacity="0.8" />
        )}
      </g>
      {/* Right slipper */}
      <g transform="rotate(9 27 20)">
        <rect x="22" y="9" width="11" height="24" rx="5.5" fill={color} stroke="#0B132B" strokeWidth="1.5" />
        {kind === 'toong' && (
          <>
            <circle cx="26" cy="15" r="1.1" fill={accent} />
            <circle cx="29.5" cy="15" r="1.1" fill={accent} />
            <circle cx="27.7" cy="19" r="1.1" fill={accent} />
            <path d="M22.5 21h10" stroke={accent} strokeWidth="3.5" />
          </>
        )}
        {kind === 'lao' && (
          <path d="M24 23l3.5-8 3.5 8" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {kind === 'sneaker' && (
          <>
            <path d="M22.5 19h10v6h-10z" fill={accent} opacity="0.85" />
            <path d="M25 15h5M25 18h5" stroke="#0B132B" strokeWidth="1.2" strokeLinecap="round" />
          </>
        )}
        {kind === 'quaihau' && (
          <>
            <path d="M22.5 16h10M22.5 25h10" stroke={accent} strokeWidth="2.6" />
          </>
        )}
        {kind === 'camap' && (
          <>
            <path d="M23 13l4.5-3 4.5 3" stroke={color} strokeWidth="2" />
            <path d="M24 19l3.5 2 3.5-2" stroke={accent} strokeWidth="2" />
            <circle cx="25.5" cy="16" r="1" fill="#0B132B" />
            <circle cx="30" cy="16" r="1" fill="#0B132B" />
          </>
        )}
        {kind === 'bong' && (
          <rect x="22.5" y="15" width="10" height="8" rx="3" fill={accent} opacity="0.8" />
        )}
      </g>
    </svg>
  );
}

export function PocketGlyph({
  kind,
  color,
  accent,
  size = 22,
}: {
  kind: PocketItem['kind'];
  color: string;
  accent: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      {kind === 'wallet' && (
        <>
          <rect x="4" y="7" width="20" height="14" rx="3" fill={color} stroke="#0B132B" strokeWidth="1.5" />
          <path d="M16 11h8v6h-8a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2Z" fill={accent} />
          <circle cx="17.5" cy="14" r="1.2" fill="#0B132B" />
        </>
      )}
      {kind === 'phone' && (
        <>
          <rect x="8" y="3.5" width="12" height="21" rx="2.5" fill={accent} stroke="#F8FAFC" strokeWidth="1.4" />
          <rect x="9.5" y="6" width="9" height="14.5" rx="1" fill={color} opacity="0.85" />
          <circle cx="14" cy="22.4" r="0.9" fill="#F8FAFC" />
        </>
      )}
      {kind === 'ring' && (
        <>
          <circle cx="14" cy="16" r="7.5" stroke={color} strokeWidth="3.2" />
          <polygon points="14,4 18,9 10,9" fill={accent} stroke={color} strokeWidth="1" />
        </>
      )}
      {kind === 'watch' && (
        <>
          <rect x="11" y="2.5" width="6" height="5" rx="1" fill={color} />
          <rect x="11" y="20.5" width="6" height="5" rx="1" fill={color} />
          <circle cx="14" cy="14" r="7.5" fill="#1C2541" stroke={color} strokeWidth="2.4" />
          <path d="M14 14v-3.5M14 14l2.8 1.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {kind === 'earbuds' && (
        <>
          <rect x="5" y="7" width="18" height="14" rx="5" fill={color} stroke="#0B132B" strokeWidth="1.4" />
          <path d="M5 12h18" stroke="#0B132B" strokeWidth="1.3" />
          <circle cx="14" cy="16" r="1.6" fill={accent} />
        </>
      )}
      {kind === 'chain' && (
        <>
          <path d="M7 7c0 10 3.5 14 7 14s7-4 7-14" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="14" cy="21" r="3" fill={accent} stroke="#0B132B" strokeWidth="1.1" />
        </>
      )}
    </svg>
  );
}

export function ThiefAvatar({ size = 34, crouching = false }: { size?: number; crouching?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={crouching ? 'scale-95 transition-transform duration-150' : 'transition-transform duration-150'}
      aria-hidden="true"
    >
      {/* Subtle lamp ground shadow */}
      <ellipse cx="20" cy="35" rx="12" ry="3.5" fill="rgba(0,0,0,0.45)" />
      {/* Cloak / hoodie */}
      <path d="M11 33c0-8 3.5-14 9-14s9 6 9 14H11Z" fill="#0B132B" stroke="#F4D35E" strokeWidth="1.4" />
      {/* Scarf */}
      <path d="M14 21h12l-2 4H16l-2-4Z" fill="#EE964B" />
      {/* Head / mask */}
      <circle cx="20" cy="16" r="6" fill="#0F172A" />
      {/* Glowing mischievous eyes */}
      <ellipse cx="17.8" cy="16.2" rx="1.6" ry="1.1" fill="#F4D35E" />
      <ellipse cx="22.2" cy="16.2" rx="1.6" ry="1.1" fill="#F4D35E" />
      {/* Stylized Vietnamese Nón Lá silhouette */}
      <path d="M6 14.5L20 4.5l14 10H6Z" fill="#1C2541" stroke="#F4D35E" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12.5 14.5L20 6.5l7.5 8" stroke="#EE964B" strokeWidth="0.9" opacity="0.65" />
    </svg>
  );
}

export function GuardDogGlyph({ barking = false, size = 24 }: { barking?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <ellipse cx="16" cy="26" rx="10" ry="3" fill="rgba(0,0,0,0.35)" />
      <path
        d="M8 23v-6c0-4 2.5-7 7-7h4c3.5 0 6 2 6 5.5v7.5h-3v-4h-11v4H8Z"
        fill={barking ? '#E63946' : '#C68B59'}
        stroke="#0B132B"
        strokeWidth="1.4"
      />
      <path d="M10 11L7 6l5 3M20 11l3-5-1 6" fill={barking ? '#E63946' : '#A96E3E'} stroke="#0B132B" strokeWidth="1.2" />
      <circle cx="19" cy="14" r="1.3" fill={barking ? '#F4D35E' : '#0B132B'} />
      {barking && (
        <path d="M26 11l3-2M27 15h3M26 19l3 2" stroke="#F4D35E" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function CaretakerGlyph({
  phase = 'calm',
  size = 24,
}: {
  phase?: 'calm' | 'warn' | 'active';
  size?: number;
}) {
  const coatColor =
    phase === 'active' ? '#E63946' : phase === 'warn' ? '#EE964B' : '#475569';
  const eyeColor = phase === 'active' ? '#FFF3C4' : '#0B132B';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <ellipse cx="16" cy="27" rx="9" ry="2.8" fill="rgba(0,0,0,0.35)" />
      {phase === 'active' && (
        <path d="M16 14L4 28h24L16 14Z" fill="rgba(244,211,94,0.22)" />
      )}
      {/* Shoulders */}
      <path
        d="M8 26c0-5 3.5-8 8-8s8 3 8 8H8Z"
        fill={coatColor}
        stroke="#0B132B"
        strokeWidth="1.4"
      />
      {/* Head */}
      <circle cx="16" cy="12" r="5" fill="#E8C5A0" stroke="#0B132B" strokeWidth="1.2" />
      {/* Hair / cap */}
      <path d="M11 11.5a5 5 0 0 1 10 0H11Z" fill="#1E293B" />
      {/* Eyes */}
      {phase === 'calm' ? (
        <>
          <path d="M13.3 12.5h1.8M16.9 12.5h1.8" stroke="#0B132B" strokeWidth="1.3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="14.2" cy="12.5" r="1.2" fill={eyeColor} />
          <circle cx="17.8" cy="12.5" r="1.2" fill={eyeColor} />
        </>
      )}
      {/* Alert / warning symbol */}
      {phase === 'warn' && (
        <circle cx="24" cy="7" r="2.5" fill="#F4D35E" />
      )}
      {phase === 'active' && (
        <path d="M24 4v5M24 11.5v.5" stroke="#F4D35E" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function StreetLampDecor({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 220" className={className} fill="none" aria-hidden="true">
      {/* Glow cone */}
      <path d="M68 42L120 218H16L68 42Z" fill="url(#lampBeamGrad)" opacity="0.55" />
      <circle cx="68" cy="40" r="34" fill="url(#lampHaloGrad)" />
      {/* Pole */}
      <rect x="24" y="28" width="5" height="192" rx="2.5" fill="#1C2541" />
      <path d="M26.5 34C26.5 22 44 20 68 24" stroke="#2F3E66" strokeWidth="4" strokeLinecap="round" />
      {/* Lamp head */}
      <path d="M56 26h24l-4 10H60l-4-10Z" fill="#0B132B" stroke="#F4D35E" strokeWidth="1.4" />
      <ellipse cx="68" cy="37" rx="8" ry="3.5" fill="#F4D35E" />
      <defs>
        <linearGradient id="lampBeamGrad" x1="68" y1="42" x2="68" y2="218" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F4D35E" stopOpacity="0.48" />
          <stop offset="1" stopColor="#F4D35E" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lampHaloGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(68 40) scale(34)">
          <stop stopColor="#F4D35E" stopOpacity="0.55" />
          <stop offset="1" stopColor="#EE964B" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}
