'use client';

import dynamic from 'next/dynamic';
import {useEffect, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {
  DESTINATION,
  ORIGIN_CITIES,
  guessOriginCity,
  offsetToDestination,
  timeIn,
  type Place
} from '@/lib/cities';
import {canRender3D} from '@/lib/motion';
import {useClientOnce, useNow, useThemeTokens} from '@/lib/useClient';
import {GlobeStatic} from './GlobeStatic';

/**
 * The 3D scene is pulled in only once we know the device should have it, and
 * never rendered on the server, so the hero's text and the still globe are in
 * the HTML and nothing waits on a 160 KB download.
 */
const Globe3D = dynamic(() => import('./Globe3D'), {ssr: false});

export function HeroScene() {
  const t = useTranslations('Home.hero');
  const locale = useLocale();

  const frame = useRef<HTMLDivElement>(null);

  // Read from the browser, with a server value so the markup matches on the
  // first client render. The visitor's own city is detected from their time
  // zone — no prompt, no IP lookup, nothing leaves the device.
  const detected = useClientOnce(guessOriginCity, ORIGIN_CITIES[0]);
  const use3D = useClientOnce(canRender3D, false);
  const now = useNow(30_000);
  const colors = useThemeTokens({
    '--role-primary': '#5B34E8',
    '--role-accent': '#0A6457',
    '--role-border-strong': '#CFC9E4'
  });

  // A city the visitor picked wins over the one we guessed.
  const [chosen, setChosen] = useState<Place | null>(null);
  const origin = chosen ?? detected;

  // Stop rendering when the hero is scrolled away or the tab is in the
  // background: a globe nobody is looking at should not drain a battery.
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!use3D) return;

    const element = frame.current;
    const onVisibility = () => setActive(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | undefined;
    if (element && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => setActive(entry.isIntersecting && !document.hidden),
        {threshold: 0.05}
      );
      observer.observe(element);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, [use3D]);

  const originTime = now ? timeIn(origin, locale, now) : null;
  const destinationTime = now ? timeIn(DESTINATION, locale, now) : null;
  const difference = now ? offsetToDestination(origin, now) : null;

  return (
    <div className="flex flex-col gap-6">
      <div ref={frame} className="relative mx-auto aspect-square w-full max-w-[26rem]">
        {/*
          The still globe is always in the markup. When 3D is available the
          canvas lays over it, so there is never an empty box and never a jump
          in height while the scene loads.
        */}
        <GlobeStatic
          origin={origin}
          className={`absolute inset-0 h-full w-full transition-opacity duration-[var(--duration-slow)] ${
            use3D ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {use3D && (
          <div className="absolute inset-0">
            <Globe3D
              origin={origin}
              active={active}
              primary={colors['--role-primary']}
              accent={colors['--role-accent']}
              dots={colors['--role-border-strong']}
            />
          </div>
        )}
      </div>

      <div className="rounded-lg border border-border bg-surface p-4">
        <label htmlFor="hero-city" className="block text-sm font-semibold text-fg-muted">
          {t('picker.label')}
        </label>

        <select
          id="hero-city"
          value={origin.id}
          onChange={(event) => {
            const found = ORIGIN_CITIES.find((city) => city.id === event.target.value);
            if (found) setChosen(found);
          }}
          className="mt-2 w-full rounded-md border border-border-strong bg-bg px-3 py-2 font-semibold text-fg"
        >
          {ORIGIN_CITIES.map((city) => (
            <option key={city.id} value={city.id}>
              {t(`cities.${city.key}`)}
            </option>
          ))}
        </select>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <dt className="text-fg-muted">{t(`cities.${origin.key}`)}</dt>
          {/*
            Blank until the clock mounts: a server-rendered time would be the
            build machine's, which is simply the wrong time.
          */}
          <dd className="text-right font-semibold tabular-nums text-fg">
            {originTime ?? ' '}
          </dd>

          <dt className="text-fg-muted">{t('cities.india')}</dt>
          <dd className="text-right font-semibold tabular-nums text-accent">
            {destinationTime ?? ' '}
          </dd>
        </dl>

        {difference && (
          <p className="mt-3 border-t border-border pt-3 text-sm text-fg-muted">
            {t('picker.difference', {hours: difference})}
          </p>
        )}
      </div>
    </div>
  );
}
