import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  /** Tailwind height utility for the logo image */
  heightClass?: string;
}

/** Manchester worker-bee mark in gold — used in About, Footer, etc. */
export function BeeMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-baba-gold"
    >
      {/* wings */}
      <ellipse
        cx="11"
        cy="9"
        rx="5"
        ry="3.4"
        transform="rotate(-28 11 9)"
        fill="currentColor"
        opacity="0.5"
      />
      <ellipse
        cx="21"
        cy="9"
        rx="5"
        ry="3.4"
        transform="rotate(28 21 9)"
        fill="currentColor"
        opacity="0.5"
      />
      {/* body */}
      <ellipse cx="16" cy="19" rx="6" ry="9" fill="currentColor" />
      {/* stripes */}
      <path
        d="M10.6 16 H21.4 M10.2 20 H21.8 M11.2 24 H20.8"
        stroke="#09080A"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export default function Logo({
  className = '',
  heightClass = 'h-12 md:h-14',
}: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="Baba Cafe & Grill — Home"
      className={`inline-flex shrink-0 items-center ${className}`}
    >
      <Image
        src="/logo.webp"
        alt="Baba Cafe & Grill"
        width={200}
        height={80}
        priority
        className={`${heightClass} w-auto object-contain object-left`}
      />
    </Link>
  );
}
