// MIOO 原创艺术字体 Logo（手绘圆润笔画）：M 屋顶、I 星星点、双 O 眼睛、微笑弧
export default function Logo({ dark = false, className = 'h-9 w-auto' }: { dark?: boolean; className?: string }) {
  const main = dark ? '#ffffff' : '#1c2b39';
  const accent = dark ? '#ff8a3d' : '#e85d04';
  return (
    <svg viewBox="0 0 440 140" className={className} role="img" aria-label="MIOO 米欧">
      <path d="M32 108 L32 36 L72 78 L112 36 L112 108" fill="none" stroke={main} strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M150 58 L150 108" stroke={accent} strokeWidth="25" strokeLinecap="round" />
      <path d="M150 12 l6.5 14.5 15.5 2 -11.5 10.5 3 15.5 -13.5-8 -13.5 8 3-15.5 -11.5-10.5 15.5-2z" fill="#ffd93d" stroke={main} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="222" cy="74" r="35" fill="none" stroke={main} strokeWidth="23" />
      <circle cx="222" cy="74" r="7" fill={main} />
      <circle cx="314" cy="74" r="35" fill="none" stroke={accent} strokeWidth="23" />
      <circle cx="314" cy="74" r="7" fill={accent} />
      <path d="M366 96 q22 14 44 0" fill="none" stroke={main} strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}
