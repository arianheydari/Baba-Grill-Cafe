interface SectionHeaderProps {
  persian: string;
  title?: string;
  subtitle?: string;
  className?: string;
  align?: 'center' | 'left';
}

/**
 * Shared eyebrow + title stack for homepage sections.
 * Farsi line is unique per section; English h2 optional when columns carry their own headings.
 */
export default function SectionHeader({
  persian,
  title,
  subtitle,
  className = '',
  align = 'center',
}: SectionHeaderProps) {
  const alignClass =
    align === 'center' ? 'text-center' : 'text-right md:text-left';

  return (
    <div className={`${alignClass} ${className}`}>
      <p
        dir="rtl"
        lang="fa"
        className="font-nastaliq text-xl text-baba-gold md:text-2xl"
      >
        {persian}
      </p>
      {title && (
        <h2 className="mt-2 font-cormorant text-4xl italic text-baba-cream md:text-5xl">
          {title}
        </h2>
      )}
      {subtitle && (
        <p
          className={`mt-3 font-inter text-sm text-baba-cream/50 ${
            align === 'center' ? 'mx-auto max-w-md' : 'max-w-md'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
