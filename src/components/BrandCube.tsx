interface BrandCubeProps {
  initials: string;
  overclock?: boolean;
  onClick?: () => void;
}

/**
 * Approved top-left isometric brand mark from ./concept-b/brand-cube.svg
 * paired with Chadi Hassen's initials ("CH").
 */
export function BrandCube({ initials, overclock = false, onClick }: BrandCubeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF1755]"
      aria-label={`${initials} — Reset view`}
      title="Reset view & filters"
    >
      <svg
        width="20"
        height="22"
        viewBox="0 0 20 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="crispEdges"
        className="transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <polygon
          points="10,0 20,5.5 10,11 0,5.5"
          fill={overclock ? '#F3EFE6' : '#FF1755'}
        />
        <polygon
          points="0,5.5 10,11 10,22 0,16.5"
          fill={overclock ? '#FF1755' : '#F3EFE6'}
        />
        <polygon points="10,11 20,5.5 20,16.5 10,22" fill="#2A2830" />
      </svg>
      <span
        className="font-pixel text-[14px] tracking-[0.2em] transition-colors duration-200 group-hover:text-[#FF1755]"
        style={{ color: 'var(--bone-top)' }}
      >
        {initials}
      </span>
    </button>
  );
}
