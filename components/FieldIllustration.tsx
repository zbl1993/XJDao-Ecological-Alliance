export default function FieldIllustration() {
  return (
    <svg
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfe6ef" />
          <stop offset="60%" stopColor="#eef3df" />
          <stop offset="100%" stopColor="#f5f0d8" />
        </linearGradient>
        <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c6d99b" />
          <stop offset="100%" stopColor="#9dbf72" />
        </linearGradient>
        <linearGradient id="river" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9fd0d8" />
          <stop offset="100%" stopColor="#6fb3c4" />
        </linearGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9fbf83" />
          <stop offset="100%" stopColor="#7fa568" />
        </linearGradient>
      </defs>
      <rect width="1200" height="420" fill="url(#sky)" />
      <circle cx="1020" cy="70" r="44" fill="#f6e3a1" opacity="0.55" />
      <circle cx="1020" cy="70" r="34" fill="#f7e9b8" opacity="0.95" />
      {/* clouds */}
      <g fill="#ffffff" opacity="0.8">
        <ellipse cx="210" cy="70" rx="54" ry="18" />
        <ellipse cx="250" cy="60" rx="38" ry="16" />
        <ellipse cx="170" cy="62" rx="30" ry="14" />
        <ellipse cx="690" cy="52" rx="46" ry="15" />
        <ellipse cx="726" cy="44" rx="32" ry="13" />
      </g>
      {/* birds */}
      <g stroke="#6f7d6a" strokeWidth="2.2" fill="none" opacity="0.75">
        <path d="M420 96 q8 -8 16 0 q8 -8 16 0" />
        <path d="M462 82 q6 -6 12 0 q6 -6 12 0" />
        <path d="M836 90 q7 -7 14 0 q7 -7 14 0" />
      </g>
      <path d="M0 150 Q150 80 300 140 Q450 190 600 130 Q760 70 900 130 Q1040 185 1200 120 L1200 220 L0 220 Z" fill="url(#hill)" opacity="0.8" />
      <path d="M0 200 Q200 150 420 195 Q620 235 820 190 Q1000 150 1200 195 L1200 280 L0 280 Z" fill="#a8c884" opacity="0.9" />
      <rect y="250" width="1200" height="170" fill="url(#field)" />
      <g opacity="0.55">
        <path d="M0 300 Q300 280 600 305 T1200 300" stroke="#8db35f" strokeWidth="10" fill="none" />
        <path d="M0 345 Q300 325 600 350 T1200 345" stroke="#8db35f" strokeWidth="10" fill="none" />
        <path d="M0 390 Q300 370 600 395 T1200 390" stroke="#8db35f" strokeWidth="10" fill="none" />
      </g>
      <path d="M-20 430 Q220 340 330 360 Q470 385 470 430 Z" fill="url(#river)" />
      <path d="M600 430 Q660 360 820 350 Q980 340 1030 300 Q1080 265 1120 270 L1200 280 L1200 430 Z" fill="#b9cf8f" opacity="0.85" />
      {/* houses */}
      <g>
        <rect x="300" y="288" width="56" height="40" fill="#f4ecd8" stroke="#b08960" strokeWidth="2" />
        <path d="M292 290 L328 262 L364 290 Z" fill="#c4644a" />
        <rect x="318" y="305" width="12" height="23" fill="#8a6a48" />
        <rect x="340" y="302" width="9" height="9" fill="#b9d6df" />
      </g>
      <g>
        <rect x="470" y="300" width="46" height="32" fill="#f4ecd8" stroke="#b08960" strokeWidth="2" />
        <path d="M463 302 L493 280 L523 302 Z" fill="#c4644a" />
        <rect x="484" y="313" width="10" height="19" fill="#8a6a48" />
      </g>
      <g>
        <rect x="760" y="270" width="60" height="42" fill="#f4ecd8" stroke="#b08960" strokeWidth="2" />
        <path d="M752 272 L790 240 L828 272 Z" fill="#b9553f" />
        <rect x="776" y="288" width="12" height="24" fill="#8a6a48" />
        <rect x="796" y="284" width="10" height="10" fill="#b9d6df" />
      </g>
      {/* trees */}
      {[
        [180, 300, 26],
        [220, 306, 18],
        [600, 296, 22],
        [640, 304, 16],
        [900, 292, 24],
        [940, 300, 17],
        [1080, 300, 20],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={Number(x) - 3} y={Number(y) - 6} width="6" height="20" fill="#8a6a48" />
          <circle cx={Number(x)} cy={Number(y) - 14} r={Number(r)} fill={i % 2 ? "#7fa568" : "#6f9a5f"} />
        </g>
      ))}
      {/* field patches */}
      {[
        [90, 330, 60, 26],
        [520, 340, 80, 20],
        [700, 330, 46, 18],
        [980, 350, 70, 22],
      ].map(([x, y, w, h], i) => (
        <ellipse key={i} cx={Number(x)} cy={Number(y)} rx={Number(w)} ry={Number(h)} fill={i % 2 ? "#d9c98a" : "#b8cf8e"} opacity="0.75" />
      ))}
      {/* flowers */}
      {[
        [120, 352, "#e7a2a2"],
        [150, 360, "#f0d58a"],
        [360, 372, "#d7a6c8"],
        [520, 382, "#e7a2a2"],
        [610, 376, "#f0d58a"],
        [880, 372, "#d7a6c8"],
        [930, 380, "#e7a2a2"],
        [1120, 376, "#f0d58a"],
      ].map(([x, y, color], i) => (
        <g key={"f" + i}>
          <circle cx={Number(x)} cy={Number(y)} r="5" fill={String(color)} opacity="0.85" />
          <circle cx={Number(x)} cy={Number(y)} r="1.6" fill="#f7f0c8" />
        </g>
      ))}
      {/* sheep / people dots */}
      {[
        [420, 350],
        [444, 358],
        [470, 350],
        [700, 360],
        [726, 352],
        [1000, 366],
      ].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={Number(x)} cy={Number(y)} rx="9" ry="6" fill="#f7f5ea" />
          <circle cx={Number(x) + 7} cy={Number(y) - 3} r="3.5" fill="#6b6252" />
        </g>
      ))}
      <path d="M0 300 Q300 285 600 300 T1200 295" stroke="#e9dfb8" strokeWidth="3" fill="none" opacity="0.8" />
    </svg>
  );
}
