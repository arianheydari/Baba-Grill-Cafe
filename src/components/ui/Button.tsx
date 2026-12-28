'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

type Variant = 'solid' | 'outline';

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}

interface ButtonAsButton extends BaseProps {
  href?: undefined;
  onClick?: () => void;
  type?: 'button' | 'submit';
}

interface ButtonAsLink extends BaseProps {
  href: string;
  onClick?: () => void;
}

type ButtonProps = ButtonAsButton | ButtonAsLink;

const base =
  'inline-flex min-h-[44px] items-center justify-center gap-2 px-8 py-3 font-cormorant italic text-lg tracking-wide transition-colors duration-300 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-baba-gold-light';

const variants: Record<Variant, string> = {
  solid: 'bg-baba-gold text-baba-black hover:bg-baba-gold-light',
  outline:
    'border border-baba-gold text-baba-gold hover:bg-baba-gold hover:text-baba-black',
};

export default function Button(props: ButtonProps) {
  const { children, variant = 'solid', className = '' } = props;
  const classes = `${base} ${variants[variant]} ${className}`;

  if ('href' in props && props.href) {
    return (
      <motion.div
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.98 }}
        className="inline-block"
      >
        <Link href={props.href} onClick={props.onClick} className={classes}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.98 }}
      type={(props as ButtonAsButton).type ?? 'button'}
      onClick={props.onClick}
      className={classes}
    >
      {children}
    </motion.button>
  );
}
