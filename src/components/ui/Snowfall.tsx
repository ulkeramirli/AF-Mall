'use client'

import { useId, type CSSProperties } from 'react'

interface SnowfallProps {
  windspeed?: number | null
}

interface FlakeConfig {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  sway: number
  opacity: number
  kind: 'dot' | 'soft' | 'crystal'
}

const HERO_FLAKES: FlakeConfig[] = Array.from({ length: 44 }, (_, i) => {
  const kind: FlakeConfig['kind'] =
    i % 5 === 0 ? 'crystal' : i % 3 === 0 ? 'soft' : 'dot'
  const layer = i % 3
  return {
    id: i,
    left: (i * 19 + (i % 7) * 11) % 100,
    size:
      kind === 'crystal'
        ? 14 + (i % 4) * 3
        : kind === 'soft'
          ? 7 + (i % 3) * 2
          : 4 + (i % 3) * 1.5,
    duration: layer === 0 ? 15 + (i % 6) : layer === 1 ? 11.5 + (i % 4) : 8.5 + (i % 3.5),
    delay: -((i * 1.19) % 15),
    sway: (i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 7),
    opacity: layer === 0 ? 0.6 : layer === 1 ? 0.82 : 0.96,
    kind,
  }
})

const GARLAND_BULBS = [
  { x: 4, y: 12, color: '#fbbf24', glow: 'rgba(251,191,36,0.75)', delay: '0s' },
  { x: 11, y: 18, color: '#f87171', glow: 'rgba(248,113,113,0.75)', delay: '0.6s' },
  { x: 18, y: 13, color: '#e0f2fe', glow: 'rgba(186,230,253,0.85)', delay: '1.2s' },
  { x: 26, y: 19, color: '#34d399', glow: 'rgba(52,211,153,0.7)', delay: '0.3s' },
  { x: 34, y: 12, color: '#fbbf24', glow: 'rgba(251,191,36,0.75)', delay: '1.5s' },
  { x: 42, y: 17, color: '#f87171', glow: 'rgba(248,113,113,0.75)', delay: '0.9s' },
  { x: 50, y: 11, color: '#e0f2fe', glow: 'rgba(186,230,253,0.85)', delay: '0.2s' },
  { x: 58, y: 18, color: '#fbbf24', glow: 'rgba(251,191,36,0.75)', delay: '1.3s' },
  { x: 66, y: 12, color: '#34d399', glow: 'rgba(52,211,153,0.7)', delay: '0.7s' },
  { x: 74, y: 19, color: '#f87171', glow: 'rgba(248,113,113,0.75)', delay: '1.7s' },
  { x: 82, y: 12, color: '#e0f2fe', glow: 'rgba(186,230,253,0.85)', delay: '0.4s' },
  { x: 90, y: 17, color: '#fbbf24', glow: 'rgba(251,191,36,0.75)', delay: '1.1s' },
  { x: 96, y: 11, color: '#f87171', glow: 'rgba(248,113,113,0.75)', delay: '0.8s' },
]

const AMBIENT_SPARKLES = [
  { left: '12%', top: '26%', color: '#fde68a', delay: '0.2s' },
  { left: '24%', top: '62%', color: '#bae6fd', delay: '1.1s' },
  { left: '46%', top: '22%', color: '#fecaca', delay: '0.7s' },
  { left: '68%', top: '68%', color: '#fde68a', delay: '1.5s' },
  { left: '84%', top: '30%', color: '#bae6fd', delay: '0.4s' },
  { left: '92%', top: '58%', color: '#ffffff', delay: '1.3s' },
]

function CrystalFlake({ size, id }: { size: number; id: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{
        filter:
          'drop-shadow(0 0 3px rgba(56, 189, 248, 0.55)) drop-shadow(0 1px 2px rgba(15, 23, 42, 0.16))',
      }}
    >
      <defs>
        <linearGradient
          id={`flake-g-${id}`}
          x1="0"
          y1="0"
          x2="24"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
      </defs>
      <path
        d="M12 2V22M3.34 7L20.66 17M20.66 7L3.34 17M9.5 4.5L12 7L14.5 4.5M9.5 19.5L12 17L14.5 19.5M4.5 10.5L7.5 10L6.5 7M19.5 13.5L16.5 14L17.5 17M19.5 10.5L16.5 10L17.5 7M4.5 13.5L7.5 14L6.5 17"
        stroke={`url(#flake-g-${id})`}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FestiveGarland() {
  return (
    <div
      className="absolute top-16 md:top-20 left-0 right-0 h-10 pointer-events-none z-20 overflow-hidden"
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="w-full h-7 opacity-45">
        <path
          d="M0,4 Q12.5,20 25,6 T50,6 T75,6 T100,4"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="0.35"
        />
      </svg>
      {GARLAND_BULBS.map((bulb, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${bulb.x}%`,
            top: `${bulb.y}px`,
            width: '7px',
            height: '7px',
            backgroundColor: bulb.color,
            boxShadow: `0 0 10px 3px ${bulb.glow}`,
            animation: `twinkle-glow 3.4s ease-in-out ${bulb.delay} infinite`,
          }}
        />
      ))}
    </div>
  )
}

export function FestiveSparkles() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
      {AMBIENT_SPARKLES.map((item, i) => (
        <span
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{
            left: item.left,
            top: item.top,
            backgroundColor: item.color,
            boxShadow: `0 0 12px 3px ${item.color}`,
            animation: `twinkle-glow 3.6s ease-in-out ${item.delay} infinite`,
          }}
        />
      ))}
    </div>
  )
}

interface ButtonSnowProps {
  compact?: boolean
  inset?: boolean
}

export function ButtonSnow({ compact = false, inset = false }: ButtonSnowProps) {
  const gradId = useId()

  if (compact) {
    return (
      <span
        className="absolute -top-[4px] left-1.5 right-1.5 h-[11px] pointer-events-none select-none z-20"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 100 14"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          style={{ filter: 'drop-shadow(0 2px 3px rgba(15, 23, 42, 0.22))' }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <path
            d="M4,8 C16,2 38,0.5 54,2 C74,3.5 88,5.5 96,8 C94,10.5 84,9 75,10.8 C64,12.5 55,8.5 44,10 C32,11.5 22,8 11,9.5 C5,10.2 2,9.2 4,8 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(125, 211, 252, 0.6)"
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M16,5.2 C34,2.4 58,2.2 78,4.6 C62,4.4 38,4.6 16,5.2 Z"
            fill="#FFFFFF"
            opacity="0.9"
          />
        </svg>
        <span className="absolute -bottom-[1px] right-1.5 w-1.5 h-1.5 rounded-full bg-white shadow-[0_1px_2px_rgba(14,165,233,0.45)]" />
      </span>
    )
  }

  return (
    <span
      className={
        inset
          ? 'absolute top-0 left-2.5 right-2.5 h-[10px] pointer-events-none select-none z-20'
          : 'absolute -top-[5px] left-2.5 right-2.5 h-[14px] pointer-events-none select-none z-20'
      }
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 16"
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
        style={{ filter: 'drop-shadow(0 2px 3px rgba(15, 23, 42, 0.16))' }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor="#BAE6FD" />
          </linearGradient>
        </defs>
        <path
          d="M2,6 C14,0.8 34,0 56,2.4 C76,4.5 96,0.5 118,2 C142,3.5 162,0.6 182,2.4 C192,3.4 198,5.4 198,6.8 C197,9.4 189,11.2 182,8.6 C174,6 167,12.8 158,10.2 C149,7.6 141,10.6 129,8.6 C115,6.2 104,13.2 93,10.2 C83,7.6 71,9.6 57,7.6 C45,6 36,11.8 27,9.2 C19,6.6 11,10.2 5.5,8.6 C2,7.8 0.5,7.2 2,6 Z"
          fill={`url(#${gradId})`}
          stroke="rgba(125, 211, 252, 0.55)"
          strokeWidth="0.75"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M18,4.2 C38,1.5 64,2 86,3.4 C108,2 134,1.8 158,3.2 C172,3.8 182,4.6 186,5.3 C170,5.1 146,4.4 120,4.8 C92,5.2 64,4.2 38,5 C28,5.2 21,4.8 18,4.2 Z"
          fill="#FFFFFF"
          opacity="0.92"
        />
      </svg>
      {!inset && (
        <>
          <span className="absolute -bottom-[2px] left-[22%] w-1.5 h-1.5 rounded-full bg-white shadow-[0_1px_2px_rgba(14,165,233,0.4)]" />
          <span className="absolute -bottom-[1px] right-[18%] w-1 h-1 rounded-full bg-sky-100 shadow-[0_1px_2px_rgba(14,165,233,0.35)]" />
        </>
      )}
    </span>
  )
}

export function Snowfall({ windspeed }: SnowfallProps) {
  const speed = typeof windspeed === 'number' && windspeed > 0 ? windspeed : 10
  const windDrift = Math.min(Math.round(speed * 2.1), 90)

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
      {HERO_FLAKES.map(flake => {
        const style = {
          left: `${flake.left}%`,
          top: 0,
          animation: `snowfall-fall ${flake.duration}s linear ${flake.delay}s infinite`,
          '--snow-drift': `${windDrift}px`,
          '--snow-sway': `${flake.sway}px`,
          '--flake-opacity': `${flake.opacity}`,
        } as CSSProperties

        return (
          <div key={flake.id} className="absolute will-change-transform" style={style}>
            {flake.kind === 'crystal' ? (
              <CrystalFlake size={flake.size} id={flake.id} />
            ) : (
              <div
                className="rounded-full"
                style={{
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  background:
                    flake.kind === 'soft'
                      ? 'radial-gradient(circle, #ffffff 35%, rgba(186,230,253,0.75) 100%)'
                      : '#ffffff',
                  boxShadow:
                    '0 0 6px rgba(56, 189, 248, 0.45), 0 0 2px rgba(15, 23, 42, 0.14)',
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
