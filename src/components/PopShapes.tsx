'use client';

import { useEffect } from 'react';

const between = (min: number, max: number) => min + Math.random() * (max - min);
const eitherWay = (min: number, max: number) => (Math.random() < 0.5 ? -1 : 1) * between(min, max);
const deg = (n: number) => `${n.toFixed(1)}deg`;
const px = (n: number) => `${n.toFixed(1)}px`;

/** Navbar links: a new random parallelogram tab every time one pops out. */
function reshapeNavLink(link: HTMLElement) {
  const tiltSide = Math.random() < 0.7 ? -1 : 1; // mostly tilted left, sometimes right
  return {
    '--pop-skew': deg(-between(8, 24)),
    '--pop-tilt': deg(tiltSide * between(2, 7)),
    '--pop-drop': px(between(5, 10)),
    '--pop-left': px(-between(1, 8)),
    '--pop-right': px(-between(1, 8)),
    '--pop-top': px(-between(0, 4)),
    '--pop-bottom': px(-between(0, 4)),
    '--pop-shadow-x': px(between(3, 7)),
    '--pop-shadow-y': px(between(3, 6)),
    link,
  };
}

/** Cards and boxes marked .laf-pop / .laf-pop-field: a new random lift, tilt and shadow every hover. */
function reshapeBox(box: HTMLElement) {
  const field = box.classList.contains('laf-pop-field');
  return {
    '--pop-tilt': deg(field ? eitherWay(0.4, 1.2) : eitherWay(1.2, 3)),
    '--pop-lift': px(field ? between(2, 4) : between(6, 11)),
    '--pop-shadow-x': px(field ? eitherWay(2, 4) : eitherWay(5, 9)),
    '--pop-shadow-y': px(field ? between(2, 4) : between(5, 9)),
    link: box,
  };
}

const NAV_LINK = '.laf-navbar .navbar-nav > .nav-link';
const BOX = '.laf-pop, .laf-pop-field';

/**
 * Re-rolls the --pop-* CSS variables each time the mouse (or keyboard focus) arrives on something
 * that pops out, so the same thing looks a little different every time. The look itself is in globals.css.
 */
const PopShapes = () => {
  useEffect(() => {
    const onEnter = (event: Event) => {
      const target = event.target as Element | null;
      const el = (target?.closest?.(`${NAV_LINK}, ${BOX}`) ?? null) as HTMLElement | null;
      if (!el) return;
      // only when the pointer first arrives, not when it moves around inside
      const from = (event as MouseEvent | FocusEvent).relatedTarget as Node | null;
      if (from && el.contains(from)) return;
      const { link, ...values } = el.matches(NAV_LINK) ? reshapeNavLink(el) : reshapeBox(el);
      Object.entries(values).forEach(([name, value]) => link.style.setProperty(name, value));
    };
    document.addEventListener('mouseover', onEnter);
    document.addEventListener('focusin', onEnter);

    // Browse posters: each one gets its own random resting tilt, new every time the page opens,
    // including posters that show up later (after searching or filtering).
    const tiltPosters = () => {
      document.querySelectorAll<HTMLElement>('.laf-poster:not([data-tilted])').forEach((poster) => {
        poster.style.setProperty('--poster-tilt', deg(eitherWay(0.6, 2.4)));
        poster.setAttribute('data-tilted', '');
      });
    };
    tiltPosters();
    const watcher = new MutationObserver(tiltPosters);
    watcher.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('mouseover', onEnter);
      document.removeEventListener('focusin', onEnter);
      watcher.disconnect();
    };
  }, []);
  return null;
};

export default PopShapes;
