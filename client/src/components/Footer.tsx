import type { View } from '../App';
import Logo from './Logo';

export default function Footer({ go }: { go: (v: View) => void }) {
  return (
    <footer className="mt-16 bg-[#341060] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <Logo dark className="h-12 w-auto" />
          <p className="mt-3 text-sm font-bold text-white/90">让创意成为独特作品</p>
          <p className="mt-1 text-[11px] font-bold tracking-[0.3em] text-white/60">CREATIVITY MADE PERSONAL.</p>
          <p className="mt-2 text-sm text-white/85">把照片变成专属涂鸦风玩偶。上传照片，免费预览，满意再下单。</p>
        </div>
        <div>
          <p className="font-bold">开始</p>
          <ul className="mt-2 space-y-2 text-sm text-white/85">
            <li><button className="min-h-[32px]" onClick={() => go('create')}>做我的玩偶</button></li>
            <li><button className="min-h-[32px]" onClick={() => go('gift')}>送礼物</button></li>
            <li><button className="min-h-[32px]" onClick={() => go('home')}>按场景选购</button></li>
          </ul>
        </div>
        <div>
          <p className="font-bold">帮助</p>
          <ul className="mt-2 space-y-2 text-sm text-white/85">
            <li>制作周期 5–8 个工作日</li>
            <li>顺丰包邮 · 定制商品按需制作</li>
            <li>破损 / 发错 14 天内联系客服补发</li>
          </ul>
        </div>
        <div>
          <p className="font-bold">支付</p>
          <p className="mt-2 text-sm text-white/85">支付宝 / 微信支付</p>
          <p className="mt-1 text-sm text-white/85">收款人：待设置</p>
          <button onClick={() => go('admin')} className="mt-4 min-h-[44px] rounded-full bg-white px-4 py-2 text-sm font-bold text-[#1c2b39]">
            进入后台管理
          </button>
        </div>
      </div>
      <p className="border-t border-white/20 py-4 text-center text-xs text-white/70">
        © 2026 MIOO · 玩偶为收藏展示品，含有小零件，不适合低龄儿童玩耍
      </p>
    </footer>
  );
}
