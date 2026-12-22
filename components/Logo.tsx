export function Logo({className = ''}: {className?: string}) {
  return (
    <span className={`inline-flex min-h-11 items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="grid h-8 w-8 place-items-center rounded-md bg-primary text-on-primary"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16l7-3 7 3Z" />
          <path d="M12 8v5M9.5 10.5h5" />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight">MyHealPass</span>
    </span>
  );
}
