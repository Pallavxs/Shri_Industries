import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';

const ThreeCanvasContent = lazy(() => import('./ThreeCanvasContent'));

class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

export default function ThreeDBackground({
  showProductPlane = false,
  className = '',
  compact = false,
}) {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const [allow3D, setAllow3D] = useState(false);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 768;

    if (!reducedMotion && !isSmallScreen) {
      setAllow3D(true);
    }
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const staticFallback = (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-10 top-8 h-24 w-24 rounded-full bg-white/15 blur-[1px]" />
      <div className="absolute right-14 top-12 h-16 w-16 rounded-full bg-[#FFCC00]/25" />
      <div className="absolute bottom-10 left-1/3 h-12 w-12 rounded-full bg-white/15" />
    </div>
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {allow3D ? (
        <ThreeErrorBoundary fallback={staticFallback}>
          <Suspense fallback={staticFallback}>
            <ThreeCanvasContent
              isVisible={isVisible}
              showProductPlane={showProductPlane}
              compact={compact}
            />
          </Suspense>
        </ThreeErrorBoundary>
      ) : (
        staticFallback
      )}
    </div>
  );
}
