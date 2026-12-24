// MIOO 米欧标准 Logo（2026-12-24 定版）：波浪 M + 星芒 O，紫蓝渐变；dark 为反白版
export default function Logo({ dark = false, className = 'h-9 w-auto' }: { dark?: boolean; className?: string }) {
  const fill = dark ? '#ffffff' : 'url(#mioo-grad)';
  const spark = dark ? '#341060' : '#ffffff';
  const cn = dark ? '#ffffff' : '#341060';
  return (
    <svg viewBox="0 0 780 180" className={className} role="img" aria-label="MIOO 米欧">
      <defs>
        <linearGradient id="mioo-grad" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#a855f7" />
          <stop offset="0.38" stopColor="#6d28d9" />
          <stop offset="0.72" stopColor="#2563eb" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <path d="M28 148 C12 148 4 128 16 102 L54 36 C68 11 100 4 126 30 L160 66 L194 30 C220 4 252 11 264 40 L280 106 C288 136 266 152 246 141 C226 130 216 96 196 96 C176 96 166 132 146 140 C126 147 110 122 96 102 C81 83 63 96 51 122 C43 140 38 148 28 148 Z" fill={fill} />
      <rect x="302" y="34" width="44" height="112" rx="22" fill={fill} />
      <path fillRule="evenodd" d="M406 34 a56 56 0 1 0 0.001 0 Z M406 66 a24 24 0 1 1 -0.001 0 Z" fill={fill} />
      <circle cx="525" cy="90" r="56" fill={fill} />
      <path d="M525 58 C531 76 538 83 556 90 C538 97 531 104 525 122 C519 104 512 97 494 90 C512 83 519 76 525 58 Z" fill={spark} />
      <text x="606" y="122" fontSize="76" fontWeight="900" letterSpacing="2" fill={cn}>米欧</text>
    </svg>
  );
}
