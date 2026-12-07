import { useEffect, useRef, useState } from "react";
import "./NeonBike.css";

const MAX_RPM = 14000;
const GEARS = 6;

const STREAKS = Array.from({ length: 10 }, (_, i) => ({
  top: 10 + i * 8 + (i % 3) * 2,
  width: 90 + ((i * 53) % 150),
  dur: 0.9 + ((i * 37) % 10) / 10,
  delay: -((i * 0.43) % 2.2),
}));

const polar = (r, deg, c = 80) => [
  c + r * Math.cos((deg * Math.PI) / 180),
  c + r * Math.sin((deg * Math.PI) / 180),
];
const arc = (a0, a1, r) => {
  const [x0, y0] = polar(r, a0);
  const [x1, y1] = polar(r, a1);
  return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
const rpmToDeg = (rpm) => 150 + (rpm / MAX_RPM) * 240;

function Wheel({ cx, cy }) {
  return (
    <g className="nb-wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r="58" className="nb-tire" />
      <circle cx={cx} cy={cy} r="53" className="nb-tread" />
      <circle cx={cx} cy={cy} r="45" className="nb-rim" />
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i * 72 * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * 9}
            y1={cy + Math.sin(a) * 9}
            x2={cx + Math.cos(a) * 44}
            y2={cy + Math.sin(a) * 44}
            className="nb-spoke"
          />
        );
      })}
      <circle cx={cx} cy={cy} r="29" className="nb-disc" />
      <circle cx={cx} cy={cy} r="8" className="nb-hub" />
    </g>
  );
}

export default function NeonBike() {
  const rootRef = useRef(null);
  const [t, setT] = useState({ rpm: 5000, gear: 1, speed: 17 });

  // Simulated ride: rev through the gears, shift, repeat.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT({ rpm: 10200, gear: 4, speed: 140 });
      return;
    }
    let rpm = 5000;
    let gear = 1;
    const id = setInterval(() => {
      rpm += 140 + gear * 12;
      if (rpm > 13300) {
        if (gear < GEARS) {
          gear += 1;
          rpm = 8700;
        } else {
          gear = 1;
          rpm = 5000;
        }
      }
      setT({ rpm, gear, speed: Math.round(gear * (rpm / 13500) * 47) });
    }, 90);
    return () => clearInterval(id);
  }, []);

  // Pointer parallax without re-rendering.
  const onMove = (e) => {
    const el = rootRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = () => {
    rootRef.current?.style.setProperty("--px", 0);
    rootRef.current?.style.setProperty("--py", 0);
  };

  const pct = Math.min(t.rpm / MAX_RPM, 1);
  const redline = t.rpm > 12000;

  return (
    <div
      ref={rootRef}
      className={`neon-bike${redline ? " is-redline" : ""}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="Animated neon red sport bike racing down a glowing grid track"
    >
      <span className="nb-aura" />
      <span className="nb-rake" />
      <span className="nb-number" aria-hidden="true">01</span>
      <span className="nb-floor" />
      {STREAKS.map((s, i) => (
        <span
          key={i}
          className="nb-streak"
          style={{ top: `${s.top}%`, width: s.width, animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` }}
        />
      ))}

      <div className="nb-stage">
        <svg viewBox="0 0 640 360" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="nb-svg">
          <defs>
            <linearGradient id="nbBody" x1="120" y1="110" x2="520" y2="215" gradientUnits="userSpaceOnUse">
              <stop className="st-hot" offset="0" />
              <stop className="st-red" offset=".5" />
              <stop className="st-deep" offset="1" />
            </linearGradient>
            <linearGradient id="nbBeam" x1="528" y1="0" x2="640" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff4ee" stopOpacity=".85" />
              <stop offset="1" stopColor="#ff4a3d" stopOpacity="0" />
            </linearGradient>
            <filter id="nbGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <ellipse cx="320" cy="308" rx="230" ry="12" className="nb-ground" filter="url(#nbGlow)" />
          <polygon points="528,171 640,112 640,232" fill="url(#nbBeam)" className="nb-beam" />

          <Wheel cx={170} cy={245} />
          <Wheel cx={476} cy={245} />

          <g className="nb-chassis">
            {/* underslung exhaust */}
            <path d="M300 254Q250 266 196 236L118 214" className="nb-exhaust" />
            <path d="M118 214 104 209" className="nb-exhaust-tip" filter="url(#nbGlow)" />
            {/* swingarm + shock */}
            <path d="M286 232 170 245" className="nb-arm" />
            <path d="M262 196 296 236" className="nb-shock" />
            {/* engine */}
            <path d="M290 200 374 214 386 254 300 264 282 238Z" className="nb-engine" />
            <path d="M304 212 372 224M306 226 378 238M308 240 382 250" className="nb-fins" />
            {/* front fork + bar */}
            <path d="M438 126 476 245" className="nb-fork" />
            <path d="M446 128 484 240" className="nb-fork-thin" />
            <path d="M434 122 408 112" className="nb-bar" />
            {/* seat + tail + tank + fairing */}
            <path d="M205 136Q240 128 276 132L284 143Q245 149 205 145Z" className="nb-seat" />
            <path
              d="M118 150 200 136Q240 142 262 140Q290 118 345 110Q395 108 428 116L458 130Q500 150 524 172L506 186Q470 196 440 202L372 218Q340 212 318 200L270 186Q220 182 190 178Z"
              className="nb-body"
            />
            <path d="M262 140Q290 118 345 110Q395 108 428 116" className="nb-spine" filter="url(#nbGlow)" />
            <path d="M330 168Q400 160 470 176" className="nb-stripe" />
            <path d="M425 114 452 84Q466 80 470 90L462 128Z" className="nb-screen" />
            <path d="M500 160 524 171 508 181Z" className="nb-lamp" filter="url(#nbGlow)" />
            <path d="M120 152 196 139" className="nb-tail" filter="url(#nbGlow)" />
          </g>
        </svg>
      </div>

      <div className="nb-chip" aria-hidden="true">
        <i /> RACE SPEC <b>01</b>
      </div>

      <div className="nb-sectors" aria-hidden="true">
        {["S1", "S2", "S3"].map((s, i) => (
          <div key={s} className="nb-sector" style={{ "--i": i }}>
            <span>{s}</span>
            <em />
          </div>
        ))}
      </div>

      <div className="nb-hud" aria-hidden="true">
        <svg viewBox="0 0 160 160">
          <path d={arc(150, 390, 64)} className="nb-track" />
          <path d={arc(rpmToDeg(11500), 390, 64)} className="nb-redzone" />
          <path d={arc(150, 390, 64)} pathLength="100" className="nb-fill" style={{ strokeDasharray: 100, strokeDashoffset: 100 - pct * 100 }} />
          {Array.from({ length: 15 }, (_, i) => {
            const a = 150 + (i / 14) * 240;
            const [x0, y0] = polar(53, a);
            const [x1, y1] = polar(i % 2 ? 49 : 45, a);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className={i >= 12 ? "nb-tick hot" : "nb-tick"} />;
          })}
          <g className="nb-needle" style={{ transform: `rotate(${-120 + pct * 240}deg)` }}>
            <line x1="80" y1="80" x2="80" y2="30" />
          </g>
          <circle cx="80" cy="80" r="4" className="nb-pivot" />
        </svg>
        <div className="nb-read">
          <strong>{t.speed}</strong>
          <small>km/h</small>
          <span className="nb-gear">
            G<b>{t.gear}</b>
          </span>
        </div>
      </div>
    </div>
  );
}