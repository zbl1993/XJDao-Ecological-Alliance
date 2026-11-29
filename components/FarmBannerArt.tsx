export default function FarmBannerArt({ hue = 130, className = "" }: { hue?: number; className?: string }) {
  const c = {
    sun: "hsl(" + hue + " 55% 72%)",
    sunCore: "hsl(" + hue + " 55% 76%)",
    hill: "hsl(" + hue + " 34% 34%)",
    field: "hsl(" + hue + " 32% 40%)",
    stripe: "hsl(" + hue + " 30% 44%)",
    wall: "hsl(" + hue + " 18% 90%)",
    roof: "hsl(" + hue + " 46% 52%)",
    trunk: "hsl(" + hue + " 38% 26%)",
    sheep: "hsl(" + hue + " 16% 92%)",
    treeA: "hsl(" + ((hue + 40) % 360) + " 30% 34%)",
    treeB: "hsl(" + ((hue + 48) % 360) + " 30% 38%)",
  };
  const trees: [number, number, number][] = [
    [90, 176, 20],
    [130, 184, 14],
    [270, 178, 16],
    [420, 174, 18],
    [560, 180, 14],
  ];
  const sheep: [number, number][] = [
    [240, 200],
    [262, 204],
    [470, 202],
  ];
  return (
    <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <circle cx="500" cy="52" r="46" fill={c.sun} opacity="0.3" />
      <circle cx="500" cy="52" r="30" fill={c.sunCore} opacity="0.45" />
      <path d="M0 130 Q120 80 250 118 Q380 156 500 108 Q560 86 600 100 L600 200 L0 200 Z" fill={c.hill} opacity="0.55" />
      <path d="M0 160 Q160 118 320 152 Q460 180 600 140 L600 220 L0 220 Z" fill={c.field} opacity="0.7" />
      <g opacity="0.5">
        <path d="M0 190 Q150 178 300 192 T600 188" stroke={c.stripe} strokeWidth="6" fill="none" />
        <path d="M0 212 Q150 200 300 214 T600 210" stroke={c.stripe} strokeWidth="6" fill="none" />
      </g>
      <g>
        <rect x="196" y="150" width="44" height="32" fill={c.wall} opacity="0.85" />
        <path d="M188 152 L218 128 L248 152 Z" fill={c.roof} opacity="0.9" />
        <rect x="212" y="164" width="10" height="18" fill={c.trunk} opacity="0.55" />
      </g>
      <g>
        <rect x="330" y="158" width="36" height="26" fill={c.wall} opacity="0.8" />
        <path d="M324 160 L348 140 L372 160 Z" fill={c.roof} opacity="0.85" />
        <rect x="344" y="170" width="8" height="14" fill={c.trunk} opacity="0.5" />
      </g>
      {trees.map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - 2.5} y={y - 4} width="5" height="16" fill={c.trunk} opacity="0.55" />
          <circle cx={x} cy={y - 12} r={r} fill={i % 2 === 0 ? c.treeA : c.treeB} opacity="0.55" />
        </g>
      ))}
      {sheep.map(([x, y], i) => (
        <g key={"s" + i}>
          <ellipse cx={x} cy={y} rx="7" ry="4.5" fill={c.sheep} opacity="0.75" />
          <circle cx={x + 5} cy={y - 2} r="2.6" fill={c.trunk} opacity="0.55" />
        </g>
      ))}
    </svg>
  );
}
