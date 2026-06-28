'use client';

interface HamburgerButtonProps {
  isOpen: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * Three-line hamburger with a cascading length wave (closed):
 * top long → mid medium → bottom short, then inverts by loop end.
 * Opens to × with transform-only motion — fixed 44 × 44 px footprint.
 */
export default function HamburgerButton({
  isOpen,
  onClick,
  className = '',
}: HamburgerButtonProps) {
  const lineBase =
    'absolute inset-x-0 h-0.5 rounded-full bg-current transition-[transform,opacity,top] duration-[280ms] ease-[cubic-bezier(0.4,0,0.2,1)]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Main Menu"
      aria-expanded={isOpen}
      aria-controls="mobile-drawer"
      className={[
        'relative flex h-11 w-11 items-center justify-center',
        'text-baba-cream transition-colors hover:text-baba-gold',
        'focus-visible:outline-none focus-visible:ring-2',
        'focus-visible:ring-baba-gold focus-visible:ring-offset-2',
        'focus-visible:ring-offset-baba-black',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span
        className="relative block h-[14px] w-[22px]"
        aria-hidden="true"
      >
        <span
          className={[
            lineBase,
            'top-0',
            isOpen ? 'hamburger-line-open-top' : 'hamburger-line-wave hamburger-line-wave--top',
          ].join(' ')}
        />
        <span
          className={[
            lineBase,
            'top-1/2',
            isOpen ? 'hamburger-line-open-mid' : 'hamburger-line-wave hamburger-line-wave--mid',
          ].join(' ')}
        />
        <span
          className={[
            lineBase,
            'bottom-0',
            isOpen ? 'hamburger-line-open-btm' : 'hamburger-line-wave hamburger-line-wave--btm',
          ].join(' ')}
        />
      </span>
    </button>
  );
}
