import type { View } from '../App';

const NAV: { id: View; label: string }[] = [
  { id: 'home', label: '首页' },
  { id: 'create', label: '做我的玩偶' },
  { id: 'gift', label: '送礼物' },
];

export default function Header({ view, go, onOrderStatus }: { view: View; go: (v: View) => void; onOrderStatus: () => void }) {
  return (
    <header className="sticky top-0 z-40 bg-[#7ec8f7]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4">
        <button onClick={() => go('home')} className="flex min-h-[44px] items-center gap-2 text-left">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ffd93d] text-2xl font-black shadow">M</span>
          <span className="leading-tight">
            <span className="block text-xl font-black tracking-wide">MIOO</span>
            <span className="block text-[11px] font-bold text-[#1c2b39]/70">把照片变成玩偶</span>
          </span>
        </button>
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-bold ${view === n.id ? 'bg-[#ffd93d] shadow' : 'hover:bg-white/60'}`}
            >
              {n.label}
            </button>
          ))}
          <button onClick={onOrderStatus} className="min-h-[44px] rounded-full px-3 py-2 text-sm font-bold text-[#1c2b39]/70 hover:bg-white/60">
            查订单
          </button>
          <button onClick={() => go('admin')} className="min-h-[44px] rounded-full px-3 py-2 text-sm font-bold text-[#1c2b39]/70 hover:bg-white/60">
            后台管理
          </button>
        </nav>
        <button onClick={() => go('create')} className="btn-primary !px-4 !py-2 text-sm md:!px-6">
          开始定制
        </button>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-2 md:hidden">
        {NAV.map((n) => (
          <button key={n.id} onClick={() => go(n.id)} className={`chip shrink-0 ${view === n.id ? 'chip-active' : ''}`}>
            {n.label}
          </button>
        ))}
        <button onClick={onOrderStatus} className="chip shrink-0">
          查订单
        </button>
        <button onClick={() => go('admin')} className="chip shrink-0">
          后台管理
        </button>
      </div>
    </header>
  );
}
