import { useEffect, useState } from 'react';

/**
 * Lightweight desktop-only ambient aurora cursor follower.
 * Uses pointer-events-none and transform-only GPU positioning so clicking,
 * text selection, and mobile touch interactions are never obstructed.
 */
export function AuroraCursor() {
  const [pos, setPos] = useState<{ x: number; y: number; interactive: boolean; visible: boolean }>({
    x: -200,
    y: -200,
    interactive: false,
    visible: false,
  });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('button, a, input, select, textarea, [role="button"]'));
      setPos({ x: e.clientX, y: e.clientY, interactive, visible: true });
    };
    const onLeave = () => setPos((p) => ({ ...p, visible: false }));

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!pos.visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden lg:block transition-transform duration-75 ease-out"
      style={{
        transform: `translate3d(${pos.x - (pos.interactive ? 18 : 12)}px, ${pos.y - (pos.interactive ? 18 : 12)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-150 ${
          pos.interactive
            ? 'h-9 w-9 border-cyan-400/70 bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.28)]'
            : 'h-6 w-6 border-cyan-300/35 bg-cyan-400/5'
        }`}
      />
    </div>
  );
}
