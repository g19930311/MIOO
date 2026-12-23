import { useMemo, useState } from 'react';
import { BEST_WORKS, SCENES, SHOWCASE, SIZES, fmt } from '../data';
import type { SiteContent } from '../api';
import type { View } from '../App';

const HERO_EXAMPLES = [
  { img: '/assets/hero-wedding.jpg', title: '婚礼双人', desc: '新娘白婚纱捧花，新郎卡其西装——把婚纱照变成一对小人。' },
  { img: '/assets/couple-lock.jpg', title: '心锁情侣', desc: '花裙女孩抱着红心锁，西装男孩举着金钥匙。' },
  { img: '/assets/bride-solo.webp', title: '捧花新娘', desc: '白长裙、金耳环，怀里是一大束彩色花。' },
  { img: '/assets/family-table.jpg', title: '全家福', desc: '爸爸妈妈、姐姐和小宝宝，一家四口整整齐齐。' },
];

const DEFAULT_FAQS = [
  { id: 1, question: '玩偶是怎么做出来的？', answer: '上传照片或写一段文字描述，我们先做一个涂鸦风 3D 预览给你确认，确认满意后用全彩树脂 3D 打印、手工打磨上色，再打包发出。' },
  { id: 2, question: '预览不满意可以改吗？', answer: '可以。预览免费、无限微调，改到你满意为止；只有确认下单后才开始制作和收费。' },
  { id: 3, question: '要做多久？', answer: '常规制作周期 5–8 个工作日，节假日高峰期为 10–12 个工作日。做好后顺丰包邮发出。' },
  { id: 4, question: '礼品卡怎么用？', answer: '下单时选个性化礼品卡或空白礼品卡，填好收礼人、祝福语和发送时间，支付后生成礼品码，收礼人凭码领取并自己填收货地址。' },
  { id: 5, question: '支持哪些支付方式？', answer: '支持支付宝和微信支付。收款商户正在接入中，收款人目前显示为「待设置」。' },
  { id: 6, question: '可以退换吗？', answer: '定制商品为按需制作，不支持无理由退换。收到破损或发错的商品，请在收货 14 天内联系客服免费补发。' },
];

const DEFAULT_REVIEWS = [
  { id: 1, author: '示例用户 · 婚礼', scene: '婚礼', rating: 5, content: '把婚纱照做成了两个小人，摆在家里每天都看得到，新娘的捧花细节都做出来了。' },
  { id: 2, author: '示例用户 · 宠物', scene: '宠物', rating: 5, content: '我家狗子的毛衣和表情都还原了，收到的时候盒子也很好看，送朋友很有面子。' },
  { id: 3, author: '示例用户 · 家庭', scene: '家庭', rating: 5, content: '一家四口整整齐齐，孩子抱着螃蟹的样子太可爱了，预览改了两次，客服都很有耐心。' },
  { id: 4, author: '示例用户 · 宝宝', scene: '宝宝', rating: 5, content: '牛油果连体衣的宝宝玩偶，颜色很正，做工比想象中细致，准备再做一个送姥姥。' },
];

export default function Home({ content, go }: { content: SiteContent | null; go: (v: View) => void }) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [sizeId, setSizeId] = useState<string>('7.6cm');
  const [cat, setCat] = useState('全部');
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [faqQ, setFaqQ] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [helpful, setHelpful] = useState<Record<number, number>>({});

  const prices = content?.prices;
  const sizeList = SIZES.map((s) => ({ ...s, price: prices?.[s.id] ?? s.price }));
  const faqs = content?.faqs?.length ? content.faqs : DEFAULT_FAQS;
  const reviews = content?.reviews?.length ? content.reviews : DEFAULT_REVIEWS;
  const cats = useMemo(() => ['全部', ...Array.from(new Set(BEST_WORKS.map((w) => w.cat)))], []);
  const works = cat === '全部' ? BEST_WORKS : BEST_WORKS.filter((w) => w.cat === cat);
  const filteredFaqs = faqs.filter((f) => !faqQ || f.question.includes(faqQ) || f.answer.includes(faqQ));
  const hero = HERO_EXAMPLES[heroIdx];
  const size = sizeList.find((s) => s.id === sizeId) ?? sizeList[0];

  return (
    <div className="mx-auto max-w-[1280px] px-4">
      {/* Hero：Canva 文字设计稿（桌面）+ 手机端首屏预览，2026-12-23 定版 */}
      <section className="my-4 flex flex-col gap-5 rounded-[1.75rem] bg-white p-5 shadow-[0_10px_30px_rgba(28,43,57,0.10)] md:my-0 md:grid md:grid-cols-2 md:grid-rows-[auto_auto] md:items-center md:gap-x-10 md:gap-y-6 md:bg-transparent md:p-0 md:py-14 md:shadow-none">
        <div className="md:col-start-1 md:row-start-1 md:self-end">
          <span className="inline-block rounded-full bg-[#e3f3fd] px-4 py-1.5 text-[13px] font-bold text-[#1f7fc4] md:bg-white md:text-sm md:text-[#1c2b39] md:shadow">
            <span className="md:hidden">照片定制玩偶 · 免费预览</span>
            <span className="hidden md:inline">MIOO 米欧 · 照片定制玩偶</span>
          </span>
          <h1 className="mt-4 text-[33px] font-black leading-[1.15] tracking-tight sm:text-5xl lg:text-[56px]">
            {!content?.hero_title || content.hero_title === '把照片，变成可以抱在手里的玩偶' ? (
              <>
                把照片，变成
                <br />
                可以<span className="text-[#e85d04] underline decoration-[#ffd9b8] decoration-[0.18em] underline-offset-[0.08em]">抱在手里</span>的玩偶
              </>
            ) : (
              content.hero_title
            )}
          </h1>
          <p className="mt-4 text-[15px] leading-[1.6] text-[#1c2b39]/70 md:text-lg">
            {content?.hero_subtitle && content.hero_subtitle !== '上传一张照片或写一段描述，免费看预览、无限微调，满意了再下单。手工上色、全彩树脂，按需制作。'
              ? content.hero_subtitle
              : '上传一张照片，或写一段描述，先免费预览、无限微调，满意了再下单。'}
          </p>
        </div>
        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <div className="md:rounded-[1.75rem] md:bg-white md:p-3 md:shadow-[0_10px_30px_rgba(28,43,57,0.10)]">
            <img src={hero.img} alt={hero.title} className="aspect-square w-full rounded-[1.25rem] object-cover" />
            <div className="flex items-center justify-between gap-2 px-1 pt-3">
              <button aria-label="上一个示例" onClick={() => setHeroIdx((heroIdx + HERO_EXAMPLES.length - 1) % HERO_EXAMPLES.length)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e3f3fd] text-xl font-black">‹</button>
              <div className="text-center">
                <p className="font-black">{hero.title}</p>
                <p className="text-xs text-[#1c2b39]/60">{hero.desc}</p>
              </div>
              <button aria-label="下一个示例" onClick={() => setHeroIdx((heroIdx + 1) % HERO_EXAMPLES.length)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e3f3fd] text-xl font-black">›</button>
            </div>
            <div className="mt-3 flex justify-center gap-2">
              {HERO_EXAMPLES.map((e, i) => (
                <button key={e.title} onClick={() => setHeroIdx(i)} className={`h-2.5 rounded-full transition ${i === heroIdx ? 'w-8 bg-[#1c2b39]' : 'w-2.5 bg-[#1c2b39]/25'}`} aria-label={e.title} />
              ))}
            </div>
            {/* 价格：桌面三列分隔，手机只留起价 */}
            <div className="mt-4 hidden grid-cols-3 divide-x divide-[#dbe9f5] border-t border-[#eef5fb] pt-4 text-center md:grid">
              {sizeList.map((s) => (
                <div key={s.id} className="px-2">
                  <p className="text-xs text-[#1c2b39]/55">{s.label}</p>
                  <p className="mt-0.5 text-xl font-black">{fmt(s.price)}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 hidden text-center text-xs text-[#1c2b39]/55 md:block">礼品套装 ¥319–¥1649 · GIFT20 礼品 8 折</p>
            <div className="mt-4 flex items-baseline gap-3 md:hidden">
              <p className="text-2xl font-black text-[#e85d04]">{fmt(Math.min(...sizeList.map((s) => s.price)))} 起</p>
              <p className="text-sm text-[#1c2b39]/60">钥匙扣 / 7.6cm / 10cm</p>
            </div>
          </div>
        </div>
        <div className="md:col-start-1 md:row-start-2 md:self-start">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button onClick={() => go('create')} className="btn-navy w-full sm:w-auto">开始创作 →</button>
            <button onClick={() => go('gift')} className="btn-ghost w-full sm:w-auto">送一份礼物</button>
          </div>
          {/* 信任点：桌面三卡，手机一条 */}
          <div className="mt-6 hidden grid-cols-3 gap-3 text-center md:grid">
            <div className="rounded-2xl bg-white p-3 shadow-[0_10px_30px_rgba(28,43,57,0.10)]"><p className="text-lg font-black">免费预览</p><p className="text-xs text-[#1c2b39]/60">满意再付</p></div>
            <div className="rounded-2xl bg-white p-3 shadow-[0_10px_30px_rgba(28,43,57,0.10)]"><p className="text-lg font-black">全彩树脂</p><p className="text-xs text-[#1c2b39]/60">手工上色</p></div>
            <div className="rounded-2xl bg-white p-3 shadow-[0_10px_30px_rgba(28,43,57,0.10)]"><p className="text-lg font-black">5–8 天制作</p><p className="text-xs text-[#1c2b39]/60">顺丰包邮</p></div>
          </div>
          <p className="mt-4 rounded-full bg-[#eef6fd] px-4 py-2.5 text-center text-[13px] font-bold text-[#1c2b39]/80 md:hidden">
            免费预览·满意再付&nbsp;|&nbsp;手工上色&nbsp;|&nbsp;5–8天顺丰包邮
          </p>
          <p className="mt-3 hidden text-xs text-[#1c2b39]/60 md:block">{content?.hero_note || '制作周期 5–8 个工作日 · 顺丰包邮'}</p>
        </div>
      </section>

      {/* 按场景选购 */}
      <section className="py-8">
        <h2 className="text-2xl font-black leading-tight md:text-[32px]">按场景选购</h2>
        <p className="mt-1 text-sm text-[#1c2b39]/65">不管是什么时刻，都有一款属于你们的玩偶。</p>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          {SCENES.map((s) => (
            <button key={s.id} onClick={() => go('create')} className="card overflow-hidden !p-0 text-left transition hover:-translate-y-1">
              <img src={s.img} alt={s.name} className="aspect-square w-full object-cover" loading="lazy" />
              <div className="p-4">
                <p className="font-black">{s.name}</p>
                <p className="text-xs text-[#1c2b39]/60">{s.note}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 尺寸对比 */}
      <section className="grid items-center gap-6 py-8 md:grid-cols-2">
        <div className="card !p-3">
          <img src="/assets/size-trio.jpg" alt="同一造型三个尺寸加钥匙扣" className="aspect-[4/3] w-full rounded-[1.25rem] object-cover" />
          <p className="px-2 pb-1 pt-3 text-sm text-[#1c2b39]/70">同一造型，大中小三只 + 钥匙扣版——实拍对比，一眼看清大小。</p>
        </div>
        <div>
          <h2 className="text-2xl font-black leading-tight md:text-[32px]">选一个适合你的尺寸</h2>
          <div className="mt-5 flex gap-2">
            {sizeList.map((s) => (
              <button key={s.id} onClick={() => setSizeId(s.id)} className={`chip flex-1 !px-2 ${sizeId === s.id ? 'chip-active' : ''}`}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="card mt-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xl font-black">{size.label}</p>
                <p className="text-sm text-[#1c2b39]/60">{size.desc}</p>
              </div>
              <p className="text-3xl font-black">{fmt(size.price)}</p>
            </div>
            <p className="mt-3 text-sm text-[#1c2b39]/70">全彩树脂 · 手工上色 · 含礼盒与顺丰包邮</p>
            <button onClick={() => go('create')} className="btn-primary mt-4 w-full">用这个尺寸定制 →</button>
          </div>
        </div>
      </section>

      {/* 每周最佳 */}
      <section className="py-8">
        <h2 className="text-2xl font-black leading-tight md:text-[32px]">每周最佳作品</h2>
        <p className="mt-1 text-sm text-[#1c2b39]/65">创作者们的最新作品，点开放大看细节。</p>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`chip shrink-0 ${cat === c ? 'chip-active' : ''}`}>{c}</button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {works.map((w, i) => (
            <button key={w.img + w.title} onClick={() => setLightbox(i)} className="card overflow-hidden !p-0 text-left transition hover:-translate-y-1">
              <img src={w.img} alt={w.title} className="aspect-square w-full object-cover" loading="lazy" />
              <div className="p-3">
                <p className="text-sm font-black">{w.title}</p>
                <p className="text-xs text-[#1c2b39]/60">{w.by}</p>
              </div>
            </button>
          ))}
        </div>
        {lightbox !== null && works[lightbox] && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setLightbox(null)}>
            <div className="w-full max-w-lg rounded-[1.75rem] bg-white p-3" onClick={(e) => e.stopPropagation()}>
              <img src={works[lightbox].img} alt={works[lightbox].title} className="aspect-square w-full rounded-[1.25rem] object-cover" />
              <div className="flex items-center justify-between px-2 py-3">
                <div><p className="font-black">{works[lightbox].title}</p><p className="text-xs text-[#1c2b39]/60">{works[lightbox].by}</p></div>
                <button onClick={() => setLightbox(null)} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e3f3fd] text-xl font-black" aria-label="关闭">×</button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 实拍展示 */}
      <section className="py-8">
        <h2 className="text-2xl font-black leading-tight md:text-[32px]">实拍展示</h2>
        <p className="mt-1 text-sm text-[#1c2b39]/65">照片是怎么变成玩偶的，实拍给你看。</p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE.map((s) => (
            <div key={s.title} className="card overflow-hidden !p-0">
              <img src={s.img} alt={s.title} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              <div className="p-4"><p className="font-black">{s.title}</p><p className="text-xs text-[#1c2b39]/60">{s.desc}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* 评价 */}
      <section className="py-8">
        <h2 className="text-2xl font-black leading-tight md:text-[32px]">大家怎么说</h2>
        <p className="mt-1 text-sm text-[#1c2b39]/65">以下为示例评价，真实买家评价上线后会在后台替换。</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {reviews.map((r, i) => (
            <div key={r.id ?? i} className="card">
              <p className="text-[#ffb800]">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
              <p className="mt-2 text-sm leading-relaxed">{r.content}</p>
              <p className="mt-3 text-xs font-bold text-[#1c2b39]/60">{r.author}</p>
              <button
                onClick={() => setHelpful((h) => ({ ...h, [i]: (h[i] ?? 0) + 1 }))}
                className="mt-3 min-h-[44px] rounded-full bg-[#e3f3fd] px-4 text-sm font-bold"
              >
                有帮助（{helpful[i] ?? 0}）
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-8">
        <h2 className="text-2xl font-black leading-tight md:text-[32px]">常见问题</h2>
        <input value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="搜索问题，比如：多久发货？" className="input mt-4" />
        <div className="mt-4 space-y-3">
          {filteredFaqs.length === 0 && <p className="card text-sm text-[#1c2b39]/60">没有找到相关问题，换个关键词试试。</p>}
          {filteredFaqs.map((f, i) => (
            <div key={f.id ?? i} className="card !py-3">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left font-bold">
                <span>{f.question}</span><span className="text-xl">{openFaq === i ? '−' : '+'}</span>
              </button>
              {openFaq === i && <p className="pb-2 text-sm leading-relaxed text-[#1c2b39]/75">{f.answer}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="card my-8 bg-[#ffd93d] text-center !py-10">
        <h2 className="text-2xl font-black leading-tight md:text-[32px]">准备好把照片变成玩偶了吗？</h2>
        <p className="mt-2 text-sm text-[#1c2b39]/70">免费预览 · 无限微调 · 满意再下单</p>
        <button onClick={() => go('create')} className="btn-ghost mt-5 !bg-white">立即开始定制 →</button>
      </section>
    </div>
  );
}
