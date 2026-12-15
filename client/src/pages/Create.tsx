import { useEffect, useRef, useState } from 'react';
import { CREATE_SAMPLES, SIZES, fmt } from '../data';
import { checkout, confirmMockPay, fetchAiCredits, generateAiPreview } from '../api';
import MockPayModal from '../components/MockPayModal';

type Mode = 'photo' | 'text';
const BACKGROUNDS = [
  { id: 'sky', label: '天蓝', cls: 'bg-[#7ec8f7]' },
  { id: 'white', label: '白色', cls: 'bg-white' },
  { id: 'sun', label: '阳光黄', cls: 'bg-[#ffd93d]' },
  { id: 'pink', label: '粉色', cls: 'bg-[#ffd6e8]' },
];

export default function Create() {
  const [mode, setMode] = useState<Mode>('photo');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [desc, setDesc] = useState('');
  const [sample, setSample] = useState(CREATE_SAMPLES[0]);
  const [sizeId, setSizeId] = useState('7.6cm');
  const [rotate, setRotate] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [bg, setBg] = useState(BACKGROUNDS[0]);
  const [tweak, setTweak] = useState(0);
  const [payMethod, setPayMethod] = useState<'alipay' | 'wechat'>('alipay');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiCredits, setAiCredits] = useState<number | null>(null);
  const [payQr, setPayQr] = useState('');
  const [mockPay, setMockPay] = useState<{ paymentOrderId: string; mockToken: string } | null>(null);
  const [mockOrderId, setMockOrderId] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const size = SIZES.find((s) => s.id === sizeId) ?? SIZES[0];
  const previewImg = photoUrl ?? sample.img;
  const hue = tweak * 12;

  useEffect(() => { fetchAiCredits().then((data) => setAiCredits(data.credits)).catch(() => setAiCredits(null)); }, []);

  function onFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setResult('请上传 JPG / PNG / WebP 格式的照片。'); return; }
    setPhotoUrl(URL.createObjectURL(file));
    setPhotoFile(file);
    setPhotoName(file.name);
    setResult('');
  }

  async function handleAiGenerate() {
    setAiBusy(true); setResult('');
    try {
      const data = await generateAiPreview(photoFile, desc);
      setPhotoUrl(data.file); setPhotoName('AI 生成结果'); setAiCredits(data.credits.credits);
      setResult('AI 预览已生成，可以继续调整或重新生成。');
    } catch (e) { setResult(e instanceof Error ? e.message : 'AI 生成失败，请稍后重试。'); }
    finally { setAiBusy(false); }
  }

  async function handleCheckout() {
    setBusy(true); setResult(''); setPayQr(''); setMockOrderId('');
    try {
      const data = await checkout({ size: sizeId, quantity: 1, payMethod });
      if (data.mock && data.mockToken) {
        setMockPay({ paymentOrderId: data.paymentOrderId, mockToken: data.mockToken });
        return;
      }
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
      else if (data.codeUrl) setPayQr(data.codeUrl);
      setResult('支付订单已创建，请完成支付。支付成功后系统会通过服务端异步回调确认订单。');
    } catch (e) { setResult(e instanceof Error ? e.message : '结算失败，请重试。'); }
    finally { setBusy(false); }
  }

  async function handleMockConfirm() {
    if (!mockPay) return;
    setBusy(true);
    try {
      const data = await confirmMockPay(mockPay.paymentOrderId, mockPay.mockToken);
      setMockOrderId(data.orderId);
      setMockPay(null);
      setResult(`模拟支付成功，订单已创建，订单号：${data.orderId}（测试，未产生真实扣款）。制作完成后可在导航栏“查订单”查看进度。`);
    } catch (e) {
      setResult(e instanceof Error ? e.message : '模拟支付确认失败');
      setMockPay(null);
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8">
      <h1 className="text-3xl font-black md:text-4xl">做我的玩偶</h1>
      <p className="mt-2 text-sm text-[#1c2b39]/70">上传照片或写描述 → 生成真实 AI 预览 → 选尺寸 → 支付下单。</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <div className="card">
            <div className="flex gap-2">
              <button onClick={() => setMode('photo')} className={`chip flex-1 ${mode === 'photo' ? 'chip-active' : ''}`}>📷 上传照片</button>
              <button onClick={() => setMode('text')} className={`chip flex-1 ${mode === 'text' ? 'chip-active' : ''}`}>✏️ 文字描述</button>
            </div>
            {mode === 'photo' ? <div className="mt-4">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
              <button onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }} className="flex min-h-[160px] w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#3aa7ec] bg-[#e3f3fd] p-6 text-center">
                <span className="text-4xl">📸</span><span className="mt-2 font-bold">{photoName ? `已选：${photoName}` : '点击上传，或把照片拖到这里'}</span><span className="mt-1 text-xs text-[#1c2b39]/60">JPG / PNG / WebP，单张不超过 10 MB</span>
              </button>
            </div> : <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} placeholder="比如：一个戴贝雷帽、穿格纹毛衣的女孩，抱着一只边牧犬……" className="input mt-4 !min-h-[120px] resize-y py-3" />}
            <button onClick={handleAiGenerate} disabled={aiBusy || (!photoFile && !desc.trim())} className="btn-primary mt-3 w-full disabled:opacity-50">{aiBusy ? 'AI 生成中…' : `生成真实 AI 预览${aiCredits === null ? '' : `（剩余 ${aiCredits} 次）`}`}</button>
            <p className="mt-2 text-xs text-[#1c2b39]/60">每次生成扣 1 次额度。生成失败会自动退回额度。</p>
          </div>
          <div className="card"><p className="font-black">或者从示例开始</p><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{CREATE_SAMPLES.map((s) => <button key={s.img} onClick={() => { setSample(s); setPhotoUrl(null); setPhotoFile(null); }} className={`overflow-hidden rounded-3xl border-4 text-left ${sample.img === s.img && !photoUrl ? 'border-[#ffd93d]' : 'border-transparent'}`}><img src={s.img} alt={s.name} className="aspect-square w-full object-cover" /><span className="block bg-white p-2 text-xs font-bold">{s.name}</span></button>)}</div><p className="mt-2 text-xs text-[#1c2b39]/60">{sample.name}：{sample.desc}</p></div>
          <div className="card"><p className="font-black">选尺寸</p><div className="mt-3 grid grid-cols-3 gap-2">{SIZES.map((s) => <button key={s.id} onClick={() => setSizeId(s.id)} className={`rounded-3xl border-2 p-3 text-center ${sizeId === s.id ? 'border-[#1c2b39] bg-[#ffd93d]' : 'border-[#dbe9f5] bg-white'}`}><span className="block font-black">{s.label}</span><span className="block text-sm font-bold">{fmt(s.price)}</span><span className="block text-[11px] text-[#1c2b39]/60">{s.desc}</span></button>)}</div></div>
        </div>
        <div className="card">
          <p className="font-black">预览工作室 <span className="text-xs font-normal text-[#1c2b39]/60">（AI 生成后可旋转、缩放、换背景和微调）</span></p>
          <div className={`mt-3 flex aspect-square items-center justify-center overflow-hidden rounded-[1.25rem] ${bg.cls} transition-colors`}><img src={previewImg} alt="玩偶预览" draggable={false} className="h-[78%] w-[78%] rounded-[1.25rem] object-cover shadow-xl transition-transform duration-200" style={{ transform: `rotate(${rotate}deg) scale(${zoom})`, filter: `hue-rotate(${hue}deg)` }} /></div>
          <div className="mt-4 space-y-3 text-sm font-bold"><label className="flex items-center gap-3">旋转<input type="range" min={-30} max={30} value={rotate} onChange={(e) => setRotate(Number(e.target.value))} className="h-11 flex-1 accent-[#3aa7ec]" /><span className="w-12 text-right">{rotate}°</span></label><label className="flex items-center gap-3">缩放<input type="range" min={0.7} max={1.4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="h-11 flex-1 accent-[#3aa7ec]" /><span className="w-12 text-right">{zoom.toFixed(2)}×</span></label><div className="flex items-center gap-2">背景{BACKGROUNDS.map((b) => <button key={b.id} onClick={() => setBg(b)} className={`h-11 min-w-[44px] rounded-full border-2 px-3 text-xs ${bg.id === b.id ? 'border-[#1c2b39]' : 'border-[#dbe9f5]'} ${b.cls}`}>{b.label}</button>)}</div><div className="flex flex-wrap gap-2"><button onClick={() => setTweak((t) => (t + 1) % 6)} className="chip">🎲 换个感觉试试</button><button onClick={() => { setRotate(0); setZoom(1); setTweak(0); setBg(BACKGROUNDS[0]); }} className="chip">↺ 重置</button></div></div>
          <div className="mt-5 rounded-3xl bg-[#e3f3fd] p-4"><div className="flex items-center justify-between"><span className="font-bold">{size.label} 玩偶</span><span className="text-2xl font-black">{fmt(size.price)}</span></div><p className="mt-1 text-xs text-[#1c2b39]/60">含礼盒与顺丰包邮 · 制作周期 5–8 个工作日</p><div className="mt-3 flex gap-2"><button onClick={() => setPayMethod('alipay')} className={`chip flex-1 ${payMethod === 'alipay' ? 'chip-active' : ''}`}>支付宝</button><button onClick={() => setPayMethod('wechat')} className={`chip flex-1 ${payMethod === 'wechat' ? 'chip-active' : ''}`}>微信支付</button></div><p className="mt-2 text-xs text-[#1c2b39]/60">支付完成以服务端回调为准。</p><button onClick={handleCheckout} disabled={busy} className="btn-primary mt-3 w-full disabled:opacity-60">{busy ? '创建支付订单中…' : `确认下单 · ${fmt(size.price)}`}</button>{result && <p className="mt-3 rounded-2xl bg-white p-3 text-sm leading-relaxed">{result}</p>}{mockOrderId && <p className="mt-2 text-xs text-[#1c2b39]/60">订单号：{mockOrderId}</p>}{payQr && <div className="mt-3 rounded-2xl bg-white p-3 text-sm"><p>请使用微信扫描支付链接：</p><a className="break-all text-blue-700 underline" href={payQr} target="_blank" rel="noreferrer">{payQr}</a></div>}</div>
        </div>
      </div>
      {mockPay && (
        <MockPayModal
          amountText={fmt(size.price)}
          payMethod={payMethod}
          orderId={mockPay.paymentOrderId}
          busy={busy}
          onConfirm={handleMockConfirm}
          onCancel={() => setMockPay(null)}
        />
      )}
    </div>
  );
}
