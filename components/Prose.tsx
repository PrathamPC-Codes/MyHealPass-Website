import type {ReactNode} from 'react';

/** Body copy column. Keeps measure and rhythm consistent across inner pages. */
export function Prose({children}: {children: ReactNode}) {
  return (
    <div className="max-w-prose space-y-5 text-lg leading-relaxed text-fg-muted [&_strong]:font-semibold [&_strong]:text-fg">
      {children}
    </div>
  );
}
