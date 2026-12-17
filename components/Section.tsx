import type {ReactNode} from 'react';
import {Container} from './Container';

export function Section({
  children,
  className = '',
  bleed = false
}: {
  children: ReactNode;
  className?: string;
  /** Skip the container when the section lays out its own full-width band. */
  bleed?: boolean;
}) {
  return (
    <section className={`py-16 sm:py-24 ${className}`}>
      {bleed ? children : <Container>{children}</Container>}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  body,
  centered = false
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  centered?: boolean;
}) {
  return (
    <div
      data-reveal
      className={centered ? 'mx-auto max-w-prose text-center' : 'max-w-prose'}
    >
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-2 text-display-md font-extrabold tracking-tight text-balance">
        {title}
      </h2>
      {body ? <p className="mt-4 text-lg text-fg-muted">{body}</p> : null}
    </div>
  );
}
