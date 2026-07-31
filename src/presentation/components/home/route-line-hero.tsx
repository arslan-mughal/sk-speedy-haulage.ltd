export function RouteLineHero() {
  return (
    <svg
      viewBox="0 0 500 280"
      fill="none"
      className="w-full max-w-md"
      role="img"
      aria-label="Illustration of a moving route from a pickup point to a drop-off point"
    >
      <path
        d="M40 220 C 120 220, 100 60, 190 60 S 300 220, 380 150 S 420 60, 452 60"
        stroke="#2C5F8A"
        strokeWidth="3"
        strokeDasharray="2 14"
        strokeLinecap="round"
        className="[stroke-dashoffset:0] motion-safe:animate-dash"
      />

      {/* pickup pin */}
      <g>
        <circle cx="40" cy="220" r="10" fill="#14213D" />
        <circle cx="40" cy="220" r="4" fill="#FAFAF7" />
        <rect x="14" y="238" width="52" height="20" rx="10" fill="#14213D" />
        <text
          x="40"
          y="252"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fill="#FAFAF7"
        >
          PICKUP
        </text>
      </g>

      {/* mid waypoint */}
      <g>
        <circle cx="190" cy="60" r="6" fill="#F2A900" stroke="#FAFAF7" strokeWidth="2" />
      </g>
      <g>
        <circle cx="380" cy="150" r="6" fill="#F2A900" stroke="#FAFAF7" strokeWidth="2" />
      </g>

      {/* drop-off pin */}
      <g>
        <circle cx="452" cy="60" r="10" fill="#F2A900" />
        <circle cx="452" cy="60" r="4" fill="#14213D" />
        <rect x="416" y="12" width="72" height="20" rx="10" fill="#F2A900" />
        <text
          x="452"
          y="26"
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize="10"
          fill="#14213D"
        >
          DROP-OFF
        </text>
      </g>
    </svg>
  );
}
