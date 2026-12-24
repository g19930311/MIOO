// MIOO 米欧标准 Logo（2026-12-24 定版）：波浪 M + 星芒 O，紫蓝渐变；dark 为反白版
export default function Logo({ dark = false, className = 'h-9 w-auto' }: { dark?: boolean; className?: string }) {
  const fill = dark ? '#ffffff' : 'url(#mioo-grad)';
  const spark = dark ? '#341060' : '#ffffff';
  const cn = dark ? '#ffffff' : '#341060';
  return (
    <svg viewBox="0 0 780 180" className={className} role="img" aria-label="MIOO 米欧">
      <defs>
        <linearGradient id="mioo-grad" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#c084fc" />
          <stop offset="0.38" stopColor="#7c3aed" />
          <stop offset="0.72" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>
      <path d="M30 150 C14 150 6 132 16 108 L48 48 C62 18 96 8 124 34 L160 70 L196 34 C224 8 258 18 270 50 L284 110 C292 140 268 156 246 144 C226 133 216 98 196 98 C176 98 166 134 146 142 C126 149 108 124 94 104 C80 85 62 98 50 124 C43 141 40 150 30 150 Z" fill={fill} />
      {!dark && (
        <>
          <clipPath id="mioo-mclip"><path d="M30 150 C14 150 6 132 16 108 L48 48 C62 18 96 8 124 34 L160 70 L196 34 C224 8 258 18 270 50 L284 110 C292 140 268 156 246 144 C226 133 216 98 196 98 C176 98 166 134 146 142 C126 149 108 124 94 104 C80 85 62 98 50 124 C43 141 40 150 30 150 Z" /></clipPath>
          <g clipPath="url(#mioo-mclip)">
            <path d="M96 104 C140 78 176 52 196 34 C224 62 256 94 284 122 C248 112 220 102 196 98 C160 102 124 104 96 104 Z" fill="#ffffff" opacity="0.10" />
            <ellipse cx="92" cy="42" rx="86" ry="34" fill="#ffffff" opacity="0.16" transform="rotate(-18 92 42)" />
            <ellipse cx="238" cy="150" rx="90" ry="30" fill="#1e1b4b" opacity="0.16" />
          </g>
        </>
      )}
      <rect x="302" y="34" width="44" height="112" rx="22" fill={fill} />
      <path fillRule="evenodd" d="M406 34 a56 56 0 1 0 0.001 0 Z M406 66 a24 24 0 1 1 -0.001 0 Z" fill={fill} />
      <circle cx="525" cy="90" r="56" fill={fill} />
      <path d="M525 58 C531 76 538 83 556 90 C538 97 531 104 525 122 C519 104 512 97 494 90 C512 83 519 76 525 58 Z" fill={spark} />
      <text x="606" y="122" fontSize="76" fontWeight="900" letterSpacing="2" fill={cn}>米欧</text>
    </svg>
  );
}
