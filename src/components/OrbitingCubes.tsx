interface OrbitingCubesProps {
  onCubeClick: (cube: 'left' | 'right') => void;
  overdriveActive: boolean;
  overclock: boolean;
  visible: boolean;
}

/**
 * Layer 2 (Foreground 2.5D parallax) orbiting mini-cubes from ./concept-b/monolith.svg.
 * Outer wrapper handles zero-lag 60fps 2.5D parallax (NO CSS transform transition);
 * inner wrapper handles the one-time boot reveal cleanly.
 */
export function OrbitingCubes({
  onCubeClick,
  overdriveActive,
  overclock,
  visible,
}: OrbitingCubesProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-20"
      style={{
        transform:
          'translate3d(calc(var(--px, 0) * 24px), calc(var(--py, 0) * 16px), 0)',
        willChange: 'transform',
      }}
    >
      <div
        className={`boot-piece pointer-events-none h-full w-full ${
          visible ? 'boot-piece-visible' : 'boot-piece-hidden-up'
        }`}
      >
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          shapeRendering="crispEdges"
          className="pointer-events-none h-full w-full"
        >
          {/* Left Orbiting Satellite Cube (Bone-white top -> shifts crimson when Overdrive active) */}
          <g
            role="button"
            tabIndex={0}
            data-orbit-cube="left"
            aria-label="Orbiting satellite cube left — anomaly trigger"
            className="animate-float-cube-a pointer-events-auto cursor-pointer outline-none transition-opacity duration-200 hover:brightness-125 focus-visible:drop-shadow-[0_0_6px_#FF1755]"
            onClick={() => onCubeClick('left')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCubeClick('left');
              }
            }}
          >
            <circle cx="560" cy="233" r="24" fill="transparent" />
            <polygon
              points="560,218 573,225.5 560,233 547,225.5"
              fill={overclock || overdriveActive ? '#FF1755' : '#F3EFE6'}
            />
            <polygon points="547,225.5 560,233 560,248 547,240.5" fill="#ABA59B" />
            <polygon points="560,233 573,225.5 573,240.5 560,248" fill="#232128" />
          </g>

          {/* Right Orbiting Satellite Cube (Crimson top -> shifts bone when Overdrive active) */}
          <g
            role="button"
            tabIndex={0}
            data-orbit-cube="right"
            aria-label="Orbiting satellite cube right — anomaly trigger"
            className="animate-float-cube-b pointer-events-auto cursor-pointer outline-none transition-opacity duration-200 hover:brightness-125 focus-visible:drop-shadow-[0_0_6px_#F3EFE6]"
            onClick={() => onCubeClick('right')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCubeClick('right');
              }
            }}
          >
            <circle cx="884" cy="279" r="24" fill="transparent" />
            <polygon
              points="884,264 897,271.5 884,279 871,271.5"
              fill={overclock || overdriveActive ? '#F3EFE6' : '#FF1755'}
            />
            <polygon points="871,271.5 884,279 884,294 871,286.5" fill="#24222A" />
            <polygon points="884,279 897,271.5 897,286.5 884,294" fill="#121116" />
          </g>
        </svg>
      </div>
    </div>
  );
}
