import { useEffect, useState } from 'react';
import {
  adminChangeAccount, adminGiftOrders, adminLogin, adminMe, adminOrders, adminResetImage,
  adminSaveContent, adminSaveFaqs, adminSaveReviews, adminUpdateProduction, adminUploadImage, fetchContent, fetchImageSlots,
} from '../api';

type Tab = 'content' | 'images' | 'orders' | 'account';

const PRODUCTION_LABELS: Record<string, string> = { pending_production: '待制作', producing: '制作中', shipped: '已发货', completed: '已完成' };
const PRODUCTION_OPTIONS = Object.entries(PRODUCTION_LABELS);
const PAY_LABELS: Record<string, string> = { pending_payment: '待支付', paid: '已支付', payment_error: '支付失败' };

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mustChange, setMustChange] = useState(false);
  const [tab, setTab] = useState<Tab>('content');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [heroTitle, setHeroTitle] = useState('');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [price76, setPrice76] = useState(569);
  const [price10, setPrice10] = useState(835);
  const [priceKey, setPriceKey] = useState(279);
  const [faqsText, setFaqsText] = useState('');
  const [reviewsText, setReviewsText] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [prodEdits, setProdEdits] = useState<Record<string, { status: string; tracking: string }>>({});
  const [slots, setSlots] = useState<{ slot: string; label: string; file: string }[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  async function loadAll() {
    const content = await fetchContent();
    if (content) {
      setHeroTitle(content.hero_title || '');
      setHeroSubtitle(content.hero_subtitle || '');
      setPrice76(content.prices?.['7.6cm'] ?? 569);
      setPrice10(content.prices?.['10cm'] ?? 835);
      setPriceKey(content.prices?.keychain ?? 279);
      setFaqsText((content.faqs || []).map((f) => `${f.question}\n${f.answer}`).join('\n---\n'));
      setReviewsText((content.reviews || []).map((r) => `${r.author} | ${r.scene} | ${r.rating}星\n${r.content}`).join('\n---\n'));
    }
    setSlots(await fetchImageSlots());
    try { setOrders(await adminGiftOrders()); } catch { /* 未登录时忽略 */ }
    try { setAllOrders(await adminOrders()); } catch { /* 未登录时忽略 */ }
  }

  async function saveProduction(o: any) {
    const edit = prodEdits[o.id];
    if (!edit) return;
    setErr(''); setMsg('');
    try {
      await adminUpdateProduction(o.id, edit.status, edit.tracking);
      setAllOrders(await adminOrders());
      setOrders(await adminGiftOrders());
      setMsg(`订单 ${o.id} 制作状态已保存。`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : '保存失败');
    }
  }

  useEffect(() => {
    if (localStorage.getItem('mioo_admin_token')) {
      adminMe().then((me) => { setLoggedIn(true); setMustChange(!!me.mustChangePassword); setUsername(me.username); loadAll(); }).catch(() => {});
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    try {
      const data = await adminLogin(username, password);
      setLoggedIn(true);
      setMustChange(data.mustChangePassword);
      await loadAll();
    } catch (e) {
      setErr(e instanceof Error ? e.message : '登录失败');
    }
  }

  function parseFaqs() {
    return faqsText.split('\n---\n').map((block) => {
      const [question = '', answer = ''] = block.split('\n');
      return { question: question.trim(), answer: answer.trim() };
    }).filter((f) => f.question);
  }
  function parseReviews() {
    return reviewsText.split('\n---\n').map((block) => {
      const [head = '', content = ''] = block.split('\n');
      const [author = '', scene = '', ratingRaw = ''] = head.split('|').map((s) => s.trim());
      return { author, scene, rating: parseInt(ratingRaw) || 5, content: content.trim() };
    }).filter((r) => r.author && r.content);
  }

  async function saveContent() {
    setErr(''); setMsg('');
    try {
      await adminSaveContent({
        hero_title: heroTitle, hero_subtitle: heroSubtitle,
        prices: { '7.6cm': price76, '10cm': price10, keychain: priceKey },
      });
      await adminSaveFaqs(parseFaqs());
      await adminSaveReviews(parseReviews());
      setMsg('已保存，前台刷新后生效。');
    } catch (e) {
      setErr(e instanceof Error ? e.message : '保存失败');
    }
  }

  async function handleUpload(slot: string, file: File | undefined) {
    if (!file) return;
    setErr(''); setMsg('');
    try {
      await adminUploadImage(slot, file);
      setSlots(await fetchImageSlots());
      setMsg(`图片位 ${slot} 已替换。`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : '上传失败');
    }
  }

  async function handleChangeAccount(e: React.FormEvent) {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await adminChangeAccount(currentPassword, newUsername, newPassword);
      setLoggedIn(false);
      setMsg('账号密码已修改，请用新账号重新登录（其他会话已登出）。');
      setCurrentPassword(''); setNewUsername(''); setNewPassword('');
    } catch (e) {
      setErr(e instanceof Error ? e.message : '修改失败');
    }
  }

  if (!loggedIn) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="card">
          <h1 className="text-2xl font-black">后台管理</h1>
          <p className="mt-1 text-sm text-[#1c2b39]/65">登录后可修改网站文字、价格、FAQ、评价与图片，查看礼品订单。</p>
          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="管理员账号" className="input" autoComplete="username" />
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="密码" className="input" autoComplete="current-password" />
            <button type="submit" className="btn-primary w-full">登录</button>
          </form>
          {err && <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-600">{err}</p>}
          {msg && <p className="mt-3 rounded-2xl bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
          <p className="mt-3 text-xs text-[#1c2b39]/60">首次启动时，临时密码会打印在后端终端里；登录后请立即去「账号设置」修改。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black">后台管理</h1>
        <button
          onClick={() => { localStorage.removeItem('mioo_admin_token'); setLoggedIn(false); }}
          className="btn-ghost !min-h-[44px]"
        >退出登录</button>
      </div>
      {mustChange && (
        <p className="mt-4 rounded-3xl bg-[#ffd93d] p-4 font-bold">⚠️ 请先去「账号设置」修改默认账号和密码，再改其他内容。</p>
      )}
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {([['content', '文字与价格'], ['images', '图片管理'], ['orders', '礼品订单'], ['account', '账号设置']] as [Tab, string][]).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)} className={`chip shrink-0 ${tab === t ? 'chip-active' : ''}`}>{label}</button>
        ))}
      </div>
      {msg && <p className="mt-4 rounded-2xl bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
      {err && <p className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-600">{err}</p>}

      {tab === 'content' && (
        <div className="card mt-4 space-y-4">
          <label className="block font-bold">首页主标题<input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="input mt-1" /></label>
          <label className="block font-bold">首页副标题<textarea value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} rows={3} className="input mt-1 !min-h-[96px] resize-y py-3" /></label>
          <div className="grid grid-cols-3 gap-3">
            <label className="block font-bold">7.6 cm（¥）<input type="number" value={price76} onChange={(e) => setPrice76(Number(e.target.value))} className="input mt-1" /></label>
            <label className="block font-bold">10 cm（¥）<input type="number" value={price10} onChange={(e) => setPrice10(Number(e.target.value))} className="input mt-1" /></label>
            <label className="block font-bold">钥匙扣（¥）<input type="number" value={priceKey} onChange={(e) => setPriceKey(Number(e.target.value))} className="input mt-1" /></label>
          </div>
          <label className="block font-bold">FAQ（每条格式：问题换行答案，条与条之间用 --- 分隔）
            <textarea value={faqsText} onChange={(e) => setFaqsText(e.target.value)} rows={10} className="input mt-1 !min-h-[200px] resize-y py-3 font-normal" />
          </label>
          <label className="block font-bold">评价（每条格式：作者 | 场景 | 5星，换行写内容，条与条之间用 --- 分隔）
            <textarea value={reviewsText} onChange={(e) => setReviewsText(e.target.value)} rows={8} className="input mt-1 !min-h-[160px] resize-y py-3 font-normal" />
          </label>
          <button onClick={saveContent} className="btn-primary">保存文字、价格、FAQ 与评价</button>
        </div>
      )}

      {tab === 'images' && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {slots.map((s) => (
            <div key={s.slot} className="card !p-3">
              <img src={s.file} alt={s.label} className="aspect-square w-full rounded-[1.25rem] object-cover" loading="lazy" />
              <p className="mt-2 text-sm font-bold">{s.label}</p>
              <p className="truncate text-xs text-[#1c2b39]/50">{s.slot}</p>
              <div className="mt-2 flex gap-2">
                <label className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#e3f3fd] text-sm font-bold">
                  上传新图
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(s.slot, e.target.files?.[0])} />
                </label>
                <button
                  onClick={async () => { await adminResetImage(s.slot); setSlots(await fetchImageSlots()); setMsg(`图片位 ${s.slot} 已恢复默认。`); }}
                  className="flex h-11 items-center justify-center rounded-full bg-white px-3 text-sm font-bold ring-1 ring-[#dbe9f5]"
                >恢复默认</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-4 space-y-5">
          <div className="card overflow-x-auto">
            <p className="font-black">礼品订单</p>
            {orders.length === 0 ? (
              <p className="mt-2 text-sm text-[#1c2b39]/60">还没有礼品订单。有人下单后会出现在这里。</p>
            ) : (
              <table className="mt-2 w-full min-w-[760px] text-left text-sm">
                <thead><tr className="border-b"><th className="py-2">礼品码</th><th>套装</th><th>金额</th><th>收礼人</th><th>支付状态</th><th>制作状态</th><th>快递单号</th><th>下单时间</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-b">
                      <td className="py-2 font-bold">{o.code || '-'}</td><td>{o.bundle}</td><td>¥{o.amount}</td>
                      <td>{o.to_name || '-'}</td><td>{PAY_LABELS[o.pay_status] || o.pay_status || o.status}{o.is_mock ? <span className="ml-1 rounded-full bg-[#ffd93d] px-2 py-0.5 text-xs font-black">模拟单</span> : null}</td>
                      <td>{PRODUCTION_LABELS[o.production_status] || '待制作'}</td><td>{o.tracking_no || '-'}</td><td>{o.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card overflow-x-auto">
            <p className="font-black">全部订单（定制 + 礼品）</p>
            <p className="mt-1 text-xs text-[#1c2b39]/60">改制作状态、填快递单号后点保存，前台“查订单”就能看到。</p>
            {allOrders.length === 0 ? (
              <p className="mt-2 text-sm text-[#1c2b39]/60">还没有订单。</p>
            ) : (
              <table className="mt-2 w-full min-w-[860px] text-left text-sm">
                <thead><tr className="border-b"><th className="py-2">订单号</th><th>类型</th><th>商品</th><th>金额</th><th>支付状态</th><th>制作状态</th><th>快递单号</th><th></th></tr></thead>
                <tbody>
                  {allOrders.map((o) => {
                    const edit = prodEdits[o.id] ?? { status: o.production_status || 'pending_production', tracking: o.tracking_no || '' };
                    const amountYuan = o.kind === 'gift' ? o.amount : Math.round(o.amount / 100);
                    return (
                      <tr key={o.id} className="border-b align-top">
                        <td className="max-w-[180px] break-all py-2 text-xs">{o.id}</td>
                        <td className="py-2">{o.kind === 'gift' ? '礼品' : '定制'}</td>
                        <td className="py-2">{o.kind === 'gift' ? (o.gift_bundle || o.subject) : o.subject}</td>
                        <td className="py-2">¥{amountYuan}</td>
                        <td className="py-2">{PAY_LABELS[o.status] || o.status}{o.is_mock ? <span className="ml-1 rounded-full bg-[#ffd93d] px-2 py-0.5 text-xs font-black">模拟单</span> : null}</td>
                        <td className="py-2">
                          <select
                            value={edit.status}
                            onChange={(e) => setProdEdits((prev) => ({ ...prev, [o.id]: { ...edit, status: e.target.value } }))}
                            className="h-11 rounded-full border-2 border-[#dbe9f5] bg-white px-2 text-sm font-bold"
                          >
                            {PRODUCTION_OPTIONS.map(([v, label]) => (
                              <option key={v} value={v}>{label}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2">
                          <input
                            value={edit.tracking}
                            onChange={(e) => setProdEdits((prev) => ({ ...prev, [o.id]: { ...edit, tracking: e.target.value } }))}
                            placeholder="快递单号"
                            className="input !h-11 !min-h-[44px] !w-[150px] !py-1"
                          />
                        </td>
                        <td className="py-2">
                          <button onClick={() => saveProduction(o)} className="btn-primary !px-4 !py-2 text-sm">保存</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'account' && (
        <form onSubmit={handleChangeAccount} className="card mt-4 max-w-lg space-y-3">
          <p className="font-black">修改后台账号密码</p>
          <p className="text-sm text-[#1c2b39]/65">修改后需要用新账号重新登录，其他会话会被登出。当前账号：{username}</p>
          <input value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} type="password" placeholder="当前密码" className="input" autoComplete="current-password" />
          <input value={newUsername} onChange={(e) => setNewUsername(e.target.value)} placeholder="新账号（至少 3 个字符）" className="input" />
          <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" placeholder="新密码（至少 8 位）" className="input" autoComplete="new-password" />
          <button type="submit" className="btn-primary">修改账号密码</button>
        </form>
      )}
    </div>
  );
}
