import "./NeonBike.css";

const STREAKS = Array.from({ length: 10 }, (_, i) => ({
  top: 10 + i * 8 + (i % 3) * 2,
  width: 90 + ((i * 53) % 150),
  dur: 0.9 + ((i * 37) % 10) / 10,
  delay: -((i * 0.43) % 2.2),
}));

function Wheel({ cx, cy }) {
  return (
    <g className="nb-wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r="62" fill="#08090d" stroke="#424550" strokeWidth="5" />
      <circle cx={cx} cy={cy} r="56" fill="#101218" stroke="#22252d" strokeWidth="6" />
      <circle cx={cx} cy={cy} r="49" fill="#0b0d11" stroke="#8a929d" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="46" fill="none" stroke="#d64339" strokeWidth="1.5" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M ${cx - 3} ${cy - 8} L ${cx - 7} ${cy - 43} L ${cx - 2} ${cy - 45} L ${cx + 4} ${cy - 8} Z`} fill="url(#nbMetal)" stroke="#15171d" strokeWidth="1" transform={`rotate(${i * 36} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r="27" fill="#a6adb3" fillOpacity=".22" stroke="#9198a0" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="21" fill="none" stroke="#b4bbc1" strokeWidth="4" strokeDasharray="2 3" />
      <circle cx={cx} cy={cy} r="10" fill="#23262d" stroke="#adb2b9" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="3" fill="#e6e8eb" />
    </g>
  );
}

export default function NeonBike() {
  return (
    <div className="neon-bike">
      <span className="nb-aura" aria-hidden="true" />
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
            <linearGradient id="nbBody" x1="0" y1="0" x2=".7" y2="1">
              <stop stopColor="#ff7b6e" /><stop offset=".22" stopColor="#dc342c" /><stop offset=".58" stopColor="#721711" /><stop offset="1" stopColor="#270e10" />
            </linearGradient>
            <linearGradient id="nbMetal" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#d1d5d9" /><stop offset=".25" stopColor="#6e747c" /><stop offset=".55" stopColor="#2c3038" /><stop offset="1" stopColor="#9299a1" />
            </linearGradient>
            <linearGradient id="nbDark" x1="0" y1="0" x2=".8" y2="1">
              <stop stopColor="#5b6068" /><stop offset=".35" stopColor="#20232a" /><stop offset="1" stopColor="#090a0e" />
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

          <g className="nb-chassis" strokeLinejoin="round" strokeLinecap="round">
            {/* Layered chassis and rear swingarm */}
            <path d="M176 245 L264 205 L320 225 L277 241 Z" fill="url(#nbDark)" stroke="#747981" strokeWidth="3" />
            <path d="M180 245 L280 226 L298 234 L211 249 Z" fill="#191b21" stroke="#8b9097" strokeWidth="2" />
            <path d="M257 160 L294 228 L357 194 L408 151" fill="none" stroke="#9d312b" strokeWidth="9" />
            <path d="M258 160 L294 228 L357 194 L408 151" fill="none" stroke="#f07668" strokeOpacity=".55" strokeWidth="2" />
            <path d="M249 169 L280 221" stroke="#252830" strokeWidth="12" />
            <path d="M249 169 L280 221" stroke="#d84338" strokeWidth="7" strokeDasharray="3 3" />
            {/* Engine and exhaust */}
            <path d="M298 180 L364 178 L383 208 L378 242 L355 255 L301 250 L280 225 Z" fill="url(#nbDark)" stroke="#777d85" strokeWidth="2" />
            <path d="M304 190 L354 188 M299 198 L361 196 M295 206 L365 204 M295 214 L366 212" stroke="#999ea4" strokeOpacity=".65" strokeWidth="2" />
            <circle cx="337" cy="228" r="21" fill="#1b1e24" stroke="#a3a8ae" strokeWidth="2" />
            <circle cx="337" cy="228" r="15" fill="url(#nbMetal)" stroke="#292d33" strokeWidth="3" />
            <circle cx="337" cy="228" r="4" fill="#292c32" />
            <path d="M373 217 Q390 254 356 264 L285 268 Q252 265 238 251" fill="none" stroke="#8b8580" strokeWidth="8" />
            <path d="M371 220 Q382 249 352 257 L284 260" fill="none" stroke="#d3c2ac" strokeWidth="2" />
            <path d="M238 245 L287 251 L291 263 L235 260 L215 254 Z" fill="url(#nbMetal)" stroke="#111318" strokeWidth="2" />
            <path d="M219 250 L235 246 L236 259 L218 256 Z" fill="#111318" stroke="#777d85" />
            {/* Front suspension and fender */}
            <path d="M429 133 L478 244" stroke="#15171b" strokeWidth="17" />
            <path d="M429 133 L478 244" stroke="url(#nbMetal)" strokeWidth="10" />
            <path d="M438 139 L480 236" stroke="#e9c195" strokeWidth="4" />
            <path d="M428 137 L407 119 L389 116" fill="none" stroke="#bec2c8" strokeWidth="4" />
            <path d="M402 116 L383 113" stroke="#17191d" strokeWidth="6" />
            <path d="M421 222 Q451 177 490 186 Q512 190 528 213 Q503 201 486 205 Q455 201 433 226 Z" fill="url(#nbDark)" stroke="#7b3030" strokeWidth="2" />
            <path d="M433 216 Q460 188 491 194" fill="none" stroke="#e56a5d" strokeOpacity=".8" strokeWidth="2" />
            {/* Tail, seat, tank and sculpted fairing */}
            <path d="M118 149 L194 135 L254 139 L279 154 L257 174 L202 170 L160 160 L124 163 Z" fill="url(#nbDark)" stroke="#7e858e" strokeWidth="2" />
            <path d="M120 151 L191 140 L220 143 L190 152 L128 157 Z" fill="#c53028" />
            <path d="M185 136 Q214 126 258 134 L279 144 L264 150 L222 147 L190 145 Z" fill="#111318" stroke="#6d7279" strokeWidth="2" />
            <path d="M266 144 Q288 118 330 111 Q374 105 411 119 L435 136 L426 166 L397 180 L360 177 L330 164 L291 165 Z" fill="url(#nbBody)" stroke="#d65b4e" strokeWidth="2" />
            <path d="M273 141 Q311 115 356 116 Q385 115 410 125 Q365 121 330 132 Q302 137 280 150 Z" fill="#f38272" fillOpacity=".28" />
            <path d="M289 158 Q320 146 351 153 L371 171 L343 183 L302 177 Z" fill="#17191f" stroke="#8b3730" strokeWidth="2" />
            <path d="M305 164 L337 159 L350 170 L337 175 L307 173 Z" fill="#777d83" fillOpacity=".45" />
            <path d="M400 131 L429 124 L466 137 L490 159 L481 180 L453 184 L430 208 L387 215 L354 202 L372 177 Z" fill="url(#nbDark)" stroke="#8d4240" strokeWidth="2" />
            <path d="M412 140 L442 134 L473 149 L482 159 L452 157 L429 171 L396 172 Z" fill="url(#nbBody)" stroke="#d45b50" strokeWidth="1.5" />
            <path d="M396 179 L430 176 L450 165 L474 164 L458 182 L434 185 L418 200 L385 206 Z" fill="#17191e" stroke="#9e3931" strokeWidth="2" />
            <path d="M397 184 L426 181 M392 190 L420 187 M388 196 L414 193" stroke="#8d949a" strokeOpacity=".7" strokeWidth="2" />
            <path d="M424 124 L438 99 Q442 94 448 97 L456 130 Z" fill="#97a8b5" fillOpacity=".22" stroke="#b4c0ca" strokeWidth="2" />
            <path d="M472 150 L490 159 L480 167 L459 162 Z" fill="#fff2e6" stroke="#f99c84" strokeWidth="2" filter="url(#nbGlow)" />
            <path d="M122 150 L157 145" stroke="#ff5b4e" strokeWidth="4" filter="url(#nbGlow)" />
            <path d="M280 145 Q315 123 351 122" fill="none" stroke="#ffc0ae" strokeOpacity=".7" strokeWidth="2" />
            <path d="M265 178 L245 202 M380 215 L393 236 L378 242" fill="none" stroke="#a8adb3" strokeWidth="3" />
            <circle cx="294" cy="228" r="4" fill="#e0e2e5" /><circle cx="379" cy="216" r="3" fill="#dfe1e3" />
          </g>
        </svg>
      </div>

    </div>
  );
}