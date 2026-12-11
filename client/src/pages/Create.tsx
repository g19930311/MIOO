import { useRef, useState } from 'react';
import { CREATE_SAMPLES, SIZES, fmt } from '../data';
import { checkout } from '../api';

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
  const fileRef = useRef<HTMLInputElement>(null);

  const size = SIZES.find((s) => s.id === sizeId) ?? SIZES[0];
  const previewImg = photoUrl ?? sample.img;
  const hue = tweak * 12;

  function onFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setResult('请上传 JPG / PNG / WebP 格式的照片。');
      return;
    }
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    setPhotoName(file.name);
    setResult('');
  }

  async function handleCheckout() {
    setBusy(true);
    setResult('');
    try {
      const data = await checkout({ size: sizeId, quantity: 1, payMethod });
      setResult(
        `已生成订单（流程演示）：应付 ${fmt(data.amount)}，支付方式为${payMethod === 'alipay' ? '支付宝' : '微信支付'}，收款人：${data.payee}。正式收款需接入商户号，当前不会产生真实扣款。`,
      );
    } catch (e) {
      setResult(e instanceof Error ? e.message : '结算失败，请重试。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8">
      <h1 className="text-3xl font-black md:text-4xl">做我的玩偶</h1>
      <p className="mt-2 text-sm text-[#1c2b39]/70">三步搞定：上传照片或写描述 → 选尺寸 → 预览确认，下单。</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* 左：输入 */}
        <div className="space-y-5">
          <div className="card">
            <div className="flex gap-2">
              <button onClick={() => setMode('photo')} className={`chip flex-1 ${mode === 'photo' ? 'chip-active' : ''}`}>📷 上传照片</button>
              <button onClick={() => setMode('text')} className={`chip flex-1 ${mode === 'text' ? 'chip-active' : ''}`}>✏️ 文字描述</button>
            </div>
            {mode === 'photo' ? (
              <div className="mt-4">
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                <button
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
                  className="flex min-h-[160px] w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#3aa7ec] bg-[#e3f3fd] p-6 text-center"
                >
                  <span className="text-4xl">📸</span>
                  <span className="mt-2 font-bold">{photoName ? `已选：${photoName}` : '点击上传，或把照片拖到这里'}</span>
                  <span className="mt-1 text-xs text-[#1c2b39]/60">JPG / PNG / WebP，正面、光线好的照片效果最好</span>
                </button>
              </div>
            ) : (
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={4}
                placeholder="比如：一个戴贝雷帽、穿格纹毛衣的女孩，抱着一只边牧犬，笑得很开心……"
                className="input mt-4 !min-h-[120px] resize-y py-3"
              />
            )}
          </div>

          <div className="card">
            <p className="font-black">或者从示例开始</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CREATE_SAMPLES.map((s) => (
                <button
                  key={s.img}
                  onClick={() => { setSample(s); setPhotoUrl(null); }}
                  className={`overflow-hidden rounded-3xl border-4 text-left ${sample.img === s.img && !photoUrl ? 'border-[#ffd93d]' : 'border-transparent'}`}
                >
                  <img src={s.img} alt={s.name} className="aspect-square w-full object-cover" />
                  <span className="block bg-white p-2 text-xs font-bold">{s.name}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#1c2b39]/60">{sample.name}：{sample.desc}</p>
          </div>

          <div className="card">
            <p className="font-black">选尺寸</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {SIZES.map((s) => (
                <button key={s.id} onClick={() => setSizeId(s.id)} className={`rounded-3xl border-2 p-3 text-center ${sizeId === s.id ? 'border-[#1c2b39] bg-[#ffd93d]' : 'border-[#dbe9f5] bg-white'}`}>
                  <span className="block font-black">{s.label}</span>
                  <span className="block text-sm font-bold">{fmt(s.price)}</span>
                  <span className="block text-[11px] text-[#1c2b39]/60">{s.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 右：预览工作室 */}
        <div className="card">
          <p className="font-black">预览工作室 <span className="text-xs font-normal text-[#1c2b39]/60">（演示预览：拖动旋转、缩放、换背景、微调）</span></p>
          <div className={`mt-3 flex aspect-square items-center justify-center overflow-hidden rounded-[1.25rem] ${bg.cls} transition-colors`}>
            <img
              src={previewImg}
              alt="预览"
              draggable={false}
              className="h-[78%] w-[78%] rounded-[1.25rem] object-cover shadow-xl transition-transform duration-200"
              style={{ transform: `rotate(${rotate}deg) scale(${zoom})`, filter: `hue-rotate(${hue}deg)` }}
            />
          </div>
          <div className="mt-4 space-y-3 text-sm font-bold">
            <label className="flex items-center gap-3">旋转
              <input type="range" min={-30} max={30} value={rotate} onChange={(e) => setRotate(Number(e.target.value))} className="h-11 flex-1 accent-[#3aa7ec]" />
              <span className="w-12 text-right">{rotate}°</span>
            </label>
            <label className="flex items-center gap-3">缩放
              <input type="range" min={0.7} max={1.4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="h-11 flex-1 accent-[#3aa7ec]" />
              <span className="w-12 text-right">{zoom.toFixed(2)}×</span>
            </label>
            <div className="flex items-center gap-2">背景
              {BACKGROUNDS.map((b) => (
                <button key={b.id} onClick={() => setBg(b)} className={`h-11 min-w-[44px] rounded-full border-2 px-3 text-xs ${bg.id === b.id ? 'border-[#1c2b39]' : 'border-[#dbe9f5]'} ${b.cls}`}>{b.label}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setTweak((t) => (t + 1) % 6)} className="chip">🎲 换个感觉试试</button>
              <button onClick={() => { setRotate(0); setZoom(1); setTweak(0); setBg(BACKGROUNDS[0]); }} className="chip">↺ 重置</button>
            </div>
          </div>

          <div className="mt-5 rounded-3xl bg-[#e3f3fd] p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold">{size.label} 玩偶</span>
              <span className="text-2xl font-black">{fmt(size.price)}</span>
            </div>
            <p className="mt-1 text-xs text-[#1c2b39]/60">含礼盒与顺丰包邮 · 制作周期 5–8 个工作日</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => setPayMethod('alipay')} className={`chip flex-1 ${payMethod === 'alipay' ? 'chip-active' : ''}`}>支付宝</button>
              <button onClick={() => setPayMethod('wechat')} className={`chip flex-1 ${payMethod === 'wechat' ? 'chip-active' : ''}`}>微信支付</button>
            </div>
            <p className="mt-2 text-xs text-[#1c2b39]/60">收款人：待设置（商户接入后正式收款）</p>
            <button onClick={handleCheckout} disabled={busy} className="btn-primary mt-3 w-full disabled:opacity-60">
              {busy ? '生成订单中…' : `确认下单 · ${fmt(size.price)}`}
            </button>
            {result && <p className="mt-3 rounded-2xl bg-white p-3 text-sm leading-relaxed">{result}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
