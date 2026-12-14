/** Decorative line icons. Every use is aria-hidden; meaning lives in the text. */
const common = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const
};

export const ShieldCheck = () => (
  <svg {...common}>
    <path d="M12 3 4 7v6c0 4.4 3.4 7.8 8 8 4.6-.2 8-3.6 8-8V7l-8-4Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const Records = () => (
  <svg {...common}>
    <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16l7-3 7 3Z" />
    <path d="M12 8v5M9.5 10.5h5" />
  </svg>
);

export const Share = () => (
  <svg {...common}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
  </svg>
);

export const Phone = () => (
  <svg {...common}>
    <rect x="6" y="2" width="12" height="20" rx="2.5" />
    <path d="M11 18h2" />
  </svg>
);

export const Languages = () => (
  <svg {...common}>
    <path d="M4 5h10M9 3v2c0 4-2.2 7.5-5 9" />
    <path d="M7 11c1.6 2.3 3.8 4 6 5M13 21l4.5-10 4.5 10M15 18h5" />
  </svg>
);

export const Clock = () => (
  <svg {...common}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const Mail = () => (
  <svg {...common}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);
