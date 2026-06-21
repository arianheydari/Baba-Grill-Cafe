interface PersianPatternProps {
  className?: string;
  opacity?: number;
  /** Tile size in px. */
  size?: number;
}

/**
 * Seamless tiling geometric 8-pointed star / arabesque pattern,
 * rendered as an SVG <pattern> overlay. Color is baba-gold.
 */
export default function PersianPattern({
  className = '',
  opacity = 0.06,
  size = 80,
}: PersianPatternProps) {
  const patternId = `persian-star-${size}`;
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
            stroke="#C4973A"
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
