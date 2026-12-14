import type {ReactNode} from 'react';

export function Card({
  children,
  className = ''
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-border bg-surface p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardIcon({
  children,
  tone = 'primary'
}: {
  children: ReactNode;
  tone?: 'primary' | 'accent' | 'subtle';
}) {
  const tones = {
    primary: 'bg-primary text-on-primary',
    accent: 'bg-accent text-on-accent',
    subtle: 'bg-primary-subtle text-on-primary-subtle'
  } as const;

  return (
    <span
      aria-hidden="true"
      className={`grid h-11 w-11 place-items-center rounded-md ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
