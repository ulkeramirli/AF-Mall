'use client'

import React from 'react'

interface AfMallLogoProps {
  variant?: 'dark' | 'light' | 'mono'
  className?: string
  width?: number | string
  height?: number | string
}

export function AfMallLogo({
  variant = 'dark',
  className = 'h-10 w-auto',
  width,
  height,
}: AfMallLogoProps) {
  const isLight = variant === 'light'
  const isMono = variant === 'mono'

  const framePrimary = isMono ? 'currentColor' : isLight ? '#E2E8F0' : '#475569'
  const frameSecondary = isMono ? 'currentColor' : isLight ? '#94A3B8' : '#94A3B8'
  const red = isMono ? 'currentColor' : isLight ? '#EF4444' : '#DC2626'
  const wordmark = isMono ? 'currentColor' : isLight ? '#FFFFFF' : '#0F172A'
  const subtitle = isMono ? 'currentColor' : isLight ? 'rgba(226,232,240,0.72)' : '#64748B'

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 64"
      className={className}
      width={width}
      height={height}
      aria-label="AF Mall Logo"
      role="img"
    >
      <g>
        <polygon points="40,5 4,27 4,33 40,12" fill={framePrimary} />
        <polygon points="40,5 76,27 76,33 40,12" fill={framePrimary} />
        <rect x="11" y="29" width="4" height="22" rx="1" fill={frameSecondary} />
        <rect x="65" y="29" width="4" height="22" rx="1" fill={frameSecondary} />
        <rect x="4" y="51" width="72" height="5" rx="1.5" fill={framePrimary} />

        <g fill={red}>
          <polygon points="25,47 30,47 37,24 32,24" />
          <polygon points="33,47 38,47 45,24 40,24" />
          <polygon points="28,37 40,37 39,40.5 27,40.5" />
          <polygon points="40,24 55,24 54,28.5 39,28.5" />
          <polygon points="37.5,33.5 50.5,33.5 49.5,37.5 36.5,37.5" />
        </g>
      </g>

      <text
        x="90"
        y="35"
        fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
        fontSize="24"
        fontWeight="900"
        letterSpacing="1.2"
      >
        <tspan fill={red}>AF</tspan>
        <tspan fill={wordmark}> MALL</tspan>
      </text>

      <rect x="90" y="42" width="24" height="2" rx="1" fill={red} />
      <text
        x="120"
        y="46.5"
        fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="3.4"
        fill={subtitle}
      >
        BAKU
      </text>
    </svg>
  )
}
