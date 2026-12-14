import {Container} from './Container';

/** The band at the top of every inner page. */
export function PageHeader({title, intro}: {title: string; intro?: string}) {
  return (
    <div className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-40 h-[22rem] w-[22rem] rounded-full bg-primary opacity-[0.14] blur-[70px]"
      />
      <Container className="relative py-14 sm:py-20">
        <h1 className="max-w-3xl text-display-md font-extrabold tracking-tight text-balance">
          {title}
        </h1>
        {intro ? (
          <p className="mt-4 max-w-prose text-lg text-fg-muted">{intro}</p>
        ) : null}
      </Container>
    </div>
  );
}
