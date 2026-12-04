export default function NeonBike() {
  return (
    <div className="neon-bike" aria-label="Animated neon sport bike illustration" role="img">
      <span className="bike-aura" />
      <span className="bike-speed speed-one" />
      <span className="bike-speed speed-two" />
      <svg viewBox="0 0 640 360" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="bikeBody" x1="200" y1="100" x2="500" y2="280" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ff5148" />
            <stop offset=".55" stopColor="#e10600" />
            <stop offset="1" stopColor="#760400" />
          </linearGradient>
          <linearGradient id="bikeGlow" x1="230" y1="110" x2="470" y2="270" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff" />
            <stop offset=".2" stopColor="#ff5148" />
            <stop offset="1" stopColor="#e10600" />
          </linearGradient>
          <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g className="bike-shadow" opacity=".45">
          <ellipse cx="330" cy="306" rx="205" ry="15" fill="#e10600" filter="url(#glow)" />
        </g>
        <g className="bike-wheel">
          <circle cx="178" cy="245" r="57" fill="#080809" stroke="#35353d" strokeWidth="8" />
          <circle cx="178" cy="245" r="39" stroke="#e10600" strokeWidth="3" strokeDasharray="5 10" />
          <circle cx="178" cy="245" r="8" fill="#d9d9df" />
        </g>
        <g className="bike-wheel">
          <circle cx="474" cy="245" r="57" fill="#080809" stroke="#35353d" strokeWidth="8" />
          <circle cx="474" cy="245" r="39" stroke="#e10600" strokeWidth="3" strokeDasharray="5 10" />
          <circle cx="474" cy="245" r="8" fill="#d9d9df" />
        </g>
        <path d="M178 245 242 137l73 11 61 84-40 13-67-49-47 49h-44Z" fill="#16161a" stroke="#72727b" strokeWidth="4" strokeLinejoin="round" />
        <path d="m242 137 45-43 79 3 48 48-35 20-82-17-55 35Z" fill="url(#bikeBody)" stroke="#ff6259" strokeWidth="3" strokeLinejoin="round" />
        <path d="m280 99 24-29h57l31 28-17 24-76-2-19-21Z" fill="#16161a" stroke="#85858e" strokeWidth="4" />
        <path d="m308 72 22-18h33l21 18" stroke="#e10600" strokeWidth="7" strokeLinecap="round" filter="url(#glow)" />
        <path d="m366 142 41-2 55 50-17 11-59-34-20-25Z" fill="url(#bikeBody)" stroke="#ff6259" strokeWidth="3" />
        <path d="m449 177 37-18 26 9-24 18-25 8-14-17Z" fill="#202026" stroke="#9a9aa5" strokeWidth="3" />
        <path d="m477 166 24-39 16 5-16 43" stroke="#d9d9df" strokeWidth="7" strokeLinecap="round" />
        <path d="m505 127 24-11" stroke="#ff5148" strokeWidth="6" strokeLinecap="round" filter="url(#glow)" />
        <path d="m210 184 32-18 49 19-28 26-42 9-20-18 9-18Z" fill="#0d0d0f" stroke="#e10600" strokeWidth="3" />
        <path d="m296 194 38 11 38 36-18 20-60-22-23-25 25-20Z" fill="#303039" stroke="#9a9aa5" strokeWidth="3" />
        <path d="m300 199 34 13 38 33" stroke="url(#bikeGlow)" strokeWidth="8" strokeLinecap="round" filter="url(#glow)" />
        <path d="m207 182 20 10" stroke="#fff" strokeWidth="5" strokeLinecap="round" filter="url(#glow)" />
        <path d="m245 137 19-27" stroke="#e10600" strokeWidth="7" strokeLinecap="round" />
        <path d="m246 136 50 13" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        <path d="M160 245h-38M492 245h35" stroke="#e10600" strokeWidth="4" strokeLinecap="round" filter="url(#glow)" />
      </svg>
      <span className="bike-label">RACE SPEC <b>01</b></span>
    </div>
  );
}
