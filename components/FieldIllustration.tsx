/** 首页主视觉插画：清晨的梯田与农舍（纯 SVG，离线可用） */
export default function FieldIllustration() {
  return (
    <svg
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="eco-field-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7ecd2" />
          <stop offset="55%" stopColor="#eef1d9" />
          <stop offset="100%" stopColor="#e2ead2" />
        </linearGradient>
        <linearGradient id="eco-field-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b9cfa0" />
          <stop offset="100%" stopColor="#a5bf8a" />
        </linearGradient>
        <linearGradient id="eco-field-hill-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9dbb80" />
          <stop offset="100%" stopColor="#87a86c" />
        </linearGradient>
        <linearGradient id="eco-field-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cdd9a4" />
          <stop offset="100%" stopColor="#b7c98c" />
        </linearGradient>
        <linearGradient id="eco-field-river" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a9d3d6" />
          <stop offset="100%" stopColor="#7db7c2" />
        </linearGradient>
      </defs>
      <rect width="1200" height="420" fill="url(#eco-field-sky)" />
      <circle cx="955" cy="86" r="82" fill="#f7e2a6" opacity="0.35" />
      <circle cx="955" cy="86" r="46" fill="#f8e7b6" />
      <g fill="#fffdf6" opacity="0.78">
        <ellipse cx="186" cy="78" rx="58" ry="17" />
        <ellipse cx="232" cy="66" rx="40" ry="15" />
        <ellipse cx="142" cy="70" rx="30" ry="13" />
        <ellipse cx="668" cy="54" rx="50" ry="14" />
        <ellipse cx="708" cy="45" rx="32" ry="12" />
      </g>
      <g fill="none" stroke="#75836b" strokeWidth="2" opacity="0.65">
        <path d="M448 100q7-8 15 0q7-8 15 0" />
        <path d="M492 86q6-6 12 0q6-6 12 0" />
        <path d="M836 96q6-7 13 0q6-7 13 0" />
      </g>
      <path d="M0 176Q150 108 316 158Q470 204 636 150Q800 96 942 154Q1080 208 1200 146V250H0Z" fill="url(#eco-field-hill-far)" opacity="0.85" />
      <path d="M0 214Q190 168 404 200Q612 232 802 196Q988 162 1200 206V306H0Z" fill="url(#eco-field-hill-mid)" />
      <rect y="252" width="1200" height="168" fill="url(#eco-field-band)" />
      <g opacity="0.5" fill="none" stroke="#8fad72" strokeWidth="7">
        <path d="M0 300Q300 280 600 306T1200 300" />
        <path d="M0 344Q300 324 600 350T1200 344" />
        <path d="M0 388Q300 368 600 394T1200 388" />
      </g>
      <path d="M-30 430Q200 352 332 368Q462 384 476 430Z" fill="url(#eco-field-river)" />
      <path d="M-30 430Q210 372 338 384Q450 396 462 430Z" fill="#bfe0e2" opacity="0.5" />
      <path d="M610 430Q668 362 826 350Q982 338 1032 300Q1082 264 1124 270L1200 280V430H610Z" fill="#bdce93" opacity="0.92" />
      <path d="M588 430Q654 386 824 374Q980 364 1036 330" fill="none" stroke="#a4bb7f" strokeWidth="3" opacity="0.8" />
      <g>
        <rect x="286" y="282" width="62" height="44" fill="#f6eeda" stroke="#b2895f" strokeWidth="2" />
        <path d="M276 284 318 252 360 284Z" fill="#c26a4c" />
        <rect x="306" y="301" width="13" height="25" fill="#8a6a48" />
        <rect x="330" y="296" width="10" height="10" fill="#bcd9e0" />
      </g>
      <g>
        <rect x="462" y="298" width="50" height="34" fill="#f6eeda" stroke="#b2895f" strokeWidth="2" />
        <path d="M454 300 488 274 522 300Z" fill="#b9553f" />
        <rect x="477" y="311" width="11" height="21" fill="#8a6a48" />
      </g>
      <g>
        <rect x="752" y="262" width="66" height="46" fill="#f6eeda" stroke="#b2895f" strokeWidth="2" />
        <path d="M742 264 786 230 830 264Z" fill="#b9553f" />
        <rect x="770" y="280" width="13" height="28" fill="#8a6a48" />
        <rect x="794" y="276" width="11" height="11" fill="#bcd9e0" />
      </g>
      <g>
        <rect x="170" y="292" width="5" height="22" fill="#8a6a48" />
        <circle cx="172" cy="278" r="25" fill="#6f9a5f" />
        <circle cx="190" cy="288" r="17" fill="#7fa568" />
        <rect x="236" y="300" width="4" height="18" fill="#8a6a48" />
        <circle cx="238" cy="288" r="18" fill="#7fa568" />
        <rect x="592" y="286" width="5" height="22" fill="#8a6a48" />
        <circle cx="594" cy="272" r="23" fill="#6f9a5f" />
        <rect x="898" y="282" width="5" height="22" fill="#8a6a48" />
        <circle cx="900" cy="268" r="24" fill="#7fa568" />
        <rect x="1072" y="292" width="4" height="20" fill="#8a6a48" />
        <circle cx="1074" cy="280" r="20" fill="#6f9a5f" />
      </g>
      <g opacity="0.8">
        <ellipse cx="86" cy="332" rx="58" ry="22" fill="#d9c98a" />
        <ellipse cx="528" cy="344" rx="74" ry="18" fill="#c8d99b" />
        <ellipse cx="708" cy="336" rx="42" ry="15" fill="#d9c98a" />
        <ellipse cx="1002" cy="352" rx="64" ry="18" fill="#c8d99b" />
      </g>
      <g opacity="0.85">
        <circle cx="118" cy="356" r="4.5" fill="#e7a2a2" />
        <circle cx="146" cy="366" r="4" fill="#f0d58a" />
        <circle cx="356" cy="382" r="4.5" fill="#d7a6c8" />
        <circle cx="520" cy="392" r="4" fill="#e7a2a2" />
        <circle cx="614" cy="384" r="4.5" fill="#f0d58a" />
        <circle cx="884" cy="378" r="4" fill="#d7a6c8" />
        <circle cx="936" cy="388" r="4.5" fill="#e7a2a2" />
        <circle cx="1124" cy="382" r="4" fill="#f0d58a" />
      </g>
      {/* 前景菜筐 */}
      <g opacity="0.95">
        <path d="M688 404h74l-9 26h-56Z" fill="#c99a62" />
        <path d="M694 404h62" stroke="#a97b46" strokeWidth="3" />
        <circle cx="706" cy="396" r="9" fill="#8fb56a" />
        <circle cx="722" cy="392" r="10" fill="#a8c47c" />
        <circle cx="740" cy="397" r="9" fill="#7fa568" />
        <circle cx="712" cy="404" r="7" fill="#e2a35f" />
        <circle cx="732" cy="405" r="7" fill="#d98a4d" />
      </g>
    </svg>
  );
}
