const PATTERN_STROKES = {
  gold: '#C4973A',
  emboss: '#5A1830',
} as const;

export type PersianPatternVariant = keyof typeof PATTERN_STROKES;

interface PersianPatternProps {
  className?: string;
  opacity?: number;
  /** Tile size in px. */
  size?: number;
  /** `gold` — default site overlay; `emboss` — same-hue burgundy for saffron interlude. */
  variant?: PersianPatternVariant;
  /** Overrides variant stroke when set. */
  strokeColor?: string;
}

/**
 * Seamless tiling geometric 8-pointed star / arabesque pattern,
 * rendered as an SVG <pattern> overlay.
 */
export default function PersianPattern({
  className = '',
  opacity = 0.06,
  size = 80,
  variant = 'gold',
  strokeColor,
}: PersianPatternProps) {
  const stroke = strokeColor ?? PATTERN_STROKES[variant];
  const patternId = `persian-star-${variant}-${size}`;
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity }}
    >
      <defs>
        <pattern
          id={patternId}
          width={size}
          height={size}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(0)"
        >
          <g
            fill="none"
            stroke={stroke}
            strokeWidth="1"
            shapeRendering="geometricPrecision"
          >
            {/* 8-pointed star built from two overlapping squares */}
            <rect
              x={size * 0.25}
              y={size * 0.25}
              width={size * 0.5}
              height={size * 0.5}
            />
            <rect
              x={size * 0.25}
              y={size * 0.25}
              width={size * 0.5}
              height={size * 0.5}
              transform={`rotate(45 ${size * 0.5} ${size * 0.5})`}
            />
            {/* central diamond accent */}
            <path
              d={`M ${size * 0.5} ${size * 0.38} L ${size * 0.62} ${size * 0.5} L ${
                size * 0.5
              } ${size * 0.62} L ${size * 0.38} ${size * 0.5} Z`}
            />
            {/* corner connectors for seamless tiling */}
            <path d={`M 0 0 L ${size * 0.25} ${size * 0.25}`} />
            <path d={`M ${size} 0 L ${size * 0.75} ${size * 0.25}`} />
            <path d={`M 0 ${size} L ${size * 0.25} ${size * 0.75}`} />
            <path d={`M ${size} ${size} L ${size * 0.75} ${size * 0.75}`} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
