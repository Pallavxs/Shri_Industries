import React, { useEffect, useRef, useState } from 'react';

function AnimatedStatValue({ value }) {
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);
  const ref = useRef(null);

  useEffect(() => {
    const match = String(value).match(/^(\d+)(.*)$/);
    if (!match || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    const targetNum = parseInt(match[1], 10);
    const suffix = match[2] || '';

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;

        const duration = 900;
        const start = performance.now();
        const step = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const current = Math.round(targetNum * progress);
          setDisplay(`${current}${suffix}`);
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{display}</span>;
}

const qualitativeTrustItems = [
  { value: 'Quality', label: 'Formulation Focus' },
  { value: 'Consistent', label: 'Batch Standards' },
  { value: 'Reliable', label: 'Distribution Network' },
  { value: 'Trusted', label: 'Household & Trade Care' },
];

export default function StatsSection({ statistics = [] }) {
  const items =
    Array.isArray(statistics) && statistics.length > 0 ? statistics : qualitativeTrustItems;

  return (
    <section className="bg-[#082C59] py-8 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((stat, idx) => (
            <div
              key={`${stat.label}-${idx}`}
              className="rounded-2xl border border-white/15 bg-white/5 px-4 py-5 text-center"
            >
              <p className="font-heading text-2xl font-extrabold text-[#FFCC00] sm:text-3xl">
                <AnimatedStatValue value={stat.value} />
              </p>
              <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-slate-200 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
