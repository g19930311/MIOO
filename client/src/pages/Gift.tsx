import { useState } from 'react';
import { GIFT_BUNDLES, PROMO_CODE, fmt } from '../data';
import { claimGift, confirmMockPay, createGiftOrder } from '../api';
import MockPayModal from '../components/MockPayModal';

type Step = 1 | 2 | 3 | 4;

const CARD_DESIGNS = [
  { id: 'd1', name: '涂鸦蓝天', cls: 'bg-[#7ec8f7]' },
  { id: 'd2', name: '阳光黄', cls: 'bg-[#ffd93d]' },
  { id: 'd3', name: '樱花粉', cls: 'bg-[#ffd6e8]' },
  { id: 'd4', name: '薄荷绿', cls: 'bg-[#b8e6c8]' },
];

export default function Gift() {
  const [step, setStep] = useState<Step>(1);
  const [cardType, setCardType] = useState<'personalized' | 'blank'>('personalized');
  const [design, setDesign] = useState(CARD_DESIGNS[0]);
  const [bundleId, setBundleId] = useState(GIFT_BUNDLES[1].id);
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sendAt, setSendAt] = useState('');
  const [payMethod, setPayMethod] = useState<'alipay' | 'wechat'>('alipay');
  const [promo, setPromo] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [giftCode, setGiftCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [flip, setFlip] = useState(false);
  const [claimCode, setClaimCode] = useState('');
  const [claimResult, setClaimResult] = useState('');
  const [paymentLink, setPaymentLink] = useState('');
  const [mockPay, setMockPay] = useState<{ paymentOrderId: string; mockToken: string } | null>(null);
  const [mockPaid, setMockPaid] = useState(false);

  const bundle = GIFT_BUNDLES.find((b) => b.id === bundleId) ?? GIFT_BUNDLES[1];
  const amount = promoApplied ? Math.round(bundle.price * 0.8) : bundle.price;

  async function handlePay() {
    setError('');
    setBusy(true);
    try {
      const data = await createGiftOrder({
        cardType, bundleId, toName, fromName, email, message, sendAt, payMethod,
        promoCode: promoApplied ? PROMO_CODE : '',
      });
      if (data.mock && data.mockToken) {
        setMockPay({ paymentOrderId: data.paymentOrderId, mockToken: data.mockToken });
        return;
      }
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
      if (data.codeUrl) setPaymentLink(data.codeUrl);
      setError('支付订单已创建。完成支付后，礼品码才会生成并可领取。');
    } catch (e) {
      setError(e instanceof Error ? e.message : '下单失败');
    } finally {
      setBusy(false);
    }
  }

  async function handleMockConfirm() {
    if (!mockPay) return;
    setBusy(true);
    setError('');
    try {
      const data = await confirmMockPay(mockPay.paymentOrderId, mockPay.mockToken);
      if (data.giftCode) setGiftCode(data.giftCode);
      setMockPaid(true);
      setMockPay(null);
      setStep(4);
    } catch (e) {
      setError(e instanceof Error ? e.message : '模拟支付确认失败');
      setMockPay(null);
    } finally {
      setBusy(false);
    }
  }

  async function handleClaim() {
    setClaimResult('');
    try {
      const data = await claimGift(claimCode);
      setClaimResult(`查到啦：${data.bundle}，送给 ${data.to_name || '收礼人'}，金额 ${fmt(data.amount)}，状态：${data.status}。请在领取页填写收货地址完成领取（演示）。`);
    } catch (e) {
      setClaimResult(e instanceof Error ? e.message : '查询失败');
    }
  }

  const steps = ['选礼品卡', '选尺寸套装', '写祝福', '结算领码'];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8">
      <h1 className="text-3xl font-black md:text-4xl">送礼物</h1>
      <p className="mt-2 text-sm text-[#1c2b39]/70">把玩偶做成礼品卡送出去，对方凭礼品码自己填收货地址领取，不用你问地址。</p>

      {/* 步骤条：手机端 2×2，桌面单行 */}
      <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
        {steps.map((s, i) => (
          <div key={s} className={`flex min-h-[44px] items-center justify-center rounded-full px-3 py-2 text-sm font-bold ${step === i + 1 ? 'bg-[#ffd93d] shadow' : 'bg-white'}`}>
            第 {i + 1} 步 · {s}
          </div>
        ))}
      </div>

      {step !== 4 ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            {step === 1 && (
              <div className="card">
                <p className="font-black">第 1 步：选礼品卡</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setCardType('personalized')} className={`chip flex-1 ${cardType === 'personalized' ? 'chip-active' : ''}`}>个性化礼品卡</button>
                  <button onClick={() => setCardType('blank')} className={`chip flex-1 ${cardType === 'blank' ? 'chip-active' : ''}`}>空白礼品卡</button>
                </div>
                <p className="mt-2 text-xs text-[#1c2b39]/60">
                  {cardType === 'personalized' ? '卡面会印上收礼人的名字和你的祝福。' : '空白卡由收礼人自己定制内容，更有惊喜。'}
                </p>
                <p className="mt-4 font-black">选卡面设计</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CARD_DESIGNS.map((d) => (
                    <button key={d.id} onClick={() => setDesign(d)} className={`h-11 rounded-full px-4 text-sm font-bold ${d.cls} ${design.id === d.id ? 'ring-2 ring-[#1c2b39]' : ''}`}>{d.name}</button>
                  ))}
                </div>
                <button onClick={() => setStep(2)} className="btn-primary mt-5 w-full">下一步 →</button>
              </div>
            )}
            {step === 2 && (
              <div className="card">
                <p className="font-black">第 2 步：选尺寸 / 套装</p>
                <img src="/assets/size-trio.jpg" alt="尺寸对比" className="mt-3 aspect-[16/9] w-full rounded-[1.25rem] object-cover" />
                <div className="mt-3 space-y-2">
                  {GIFT_BUNDLES.map((b) => (
                    <button key={b.id} onClick={() => setBundleId(b.id)} className={`flex w-full min-h-[44px] items-center justify-between rounded-2xl border-2 px-4 py-2.5 font-bold ${bundleId === b.id ? 'border-[#1c2b39] bg-[#ffd93d]' : 'border-[#dbe9f5] bg-white'}`}>
                      <span>{b.name}</span><span>{fmt(b.price)}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setStep(1)} className="btn-ghost flex-1">上一步</button>
                  <button onClick={() => setStep(3)} className="btn-primary flex-1">下一步 →</button>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="card">
                <p className="font-black">第 3 步：写祝福</p>
                <div className="mt-3 space-y-3">
                  <input value={toName} onChange={(e) => setToName(e.target.value)} placeholder="收礼人名字（To）" className="input" />
                  <input value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="你的名字（From）" className="input" />
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="收礼人邮箱（用于发送礼品卡）" className="input" />
                  <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="写一句祝福吧……" className="input !min-h-[96px] resize-y py-3" />
                  <label className="block text-sm font-bold">发送时间
                    <input value={sendAt} onChange={(e) => setSendAt(e.target.value)} type="datetime-local" className="input mt-1" />
                  </label>
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setStep(2)} className="btn-ghost flex-1">上一步</button>
                  <button onClick={handlePay} disabled={busy} className="btn-primary flex-1 disabled:opacity-60">
                    {busy ? '创建支付订单中…' : `支付 ${fmt(amount)} 并生成礼品码`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 右：卡面预览 + 订单摘要 */}
          <div className="space-y-5">
            <div className="card">
              <p className="font-black">礼品卡预览 <span className="text-xs font-normal text-[#1c2b39]/60">（点卡面翻到背面）</span></p>
              <button onClick={() => setFlip(!flip)} className={`mt-3 flex aspect-[16/10] w-full flex-col items-center justify-center rounded-[1.25rem] p-6 text-center shadow-inner ${design.cls}`}>
                {!flip ? (
                  <>
                    <span className="text-5xl">🎁</span>
                    <span className="mt-3 text-xl font-black">{design.name} · MIOO 礼品卡</span>
                    <span className="mt-1 text-sm">{cardType === 'personalized' ? `To ${toName || '收礼人'} · From ${fromName || '你'}` : '空白礼品卡 · 等你来定制'}</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm font-bold">祝福语</span>
                    <span className="mt-2 text-base leading-relaxed">{message || '（还没有写祝福语）'}</span>
                    <span className="mt-3 text-xs text-[#1c2b39]/60">{bundle.name} · {fmt(bundle.price)}</span>
                  </>
                )}
              </button>
              <img src="/assets/couple-lock.jpg" alt="心锁情侣" className="mt-3 aspect-[16/9] w-full rounded-[1.25rem] object-cover" />
            </div>

            <div className="card">
              <p className="font-black">订单摘要</p>
              <div className="mt-2 space-y-1 text-sm">
                <p className="flex justify-between"><span>{bundle.name}</span><span className="font-bold">{fmt(bundle.price)}</span></p>
                <p className="flex justify-between"><span>礼品卡</span><span>免费</span></p>
                {promoApplied && <p className="flex justify-between text-green-700"><span>优惠码 {PROMO_CODE}（8 折）</span><span>−{fmt(bundle.price - amount)}</span></p>}
                <p className="flex justify-between border-t pt-2 text-base font-black"><span>应付</span><span>{fmt(amount)}</span></p>
              </div>
              <div className="mt-3 flex gap-2">
                <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder={`优惠码，如 ${PROMO_CODE}`} className="input flex-1" />
                <button
                  onClick={() => { if (promo.trim().toUpperCase() === PROMO_CODE) { setPromoApplied(true); setError(''); } else { setError('优惠码不正确'); } }}
                  className="btn-ghost !px-4"
                >使用</button>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => setPayMethod('alipay')} className={`chip flex-1 ${payMethod === 'alipay' ? 'chip-active' : ''}`}>支付宝</button>
                <button onClick={() => setPayMethod('wechat')} className={`chip flex-1 ${payMethod === 'wechat' ? 'chip-active' : ''}`}>微信支付</button>
              </div>
              <p className="mt-2 text-xs text-[#1c2b39]/60">收款人：待设置（商户接入后正式收款）</p>
              {step === 3 && (
                <button onClick={handlePay} disabled={busy} className="btn-primary mt-3 w-full disabled:opacity-60">
                  {busy ? '创建支付订单中…' : `支付 ${fmt(amount)} 并生成礼品码`}
                </button>
              )}
              {error && <p className="mt-2 rounded-2xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
              {paymentLink && <p className="mt-2 break-all rounded-2xl bg-[#e3f3fd] p-3 text-sm">请使用微信扫描或打开支付链接：<a className="text-blue-700 underline" href={paymentLink} target="_blank" rel="noreferrer">{paymentLink}</a></p>}
            </div>

            <div className="card">
              <p className="font-black">我是收礼人，凭码领取</p>
              <div className="mt-3 flex gap-2">
                <input value={claimCode} onChange={(e) => setClaimCode(e.target.value)} placeholder="输入礼品码，如 MIOO-XXXXXX" className="input flex-1" />
                <button onClick={handleClaim} className="btn-primary !px-4">领取</button>
              </div>
              {claimResult && <p className="mt-3 rounded-2xl bg-[#e3f3fd] p-3 text-sm leading-relaxed">{claimResult}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className="card mx-auto mt-6 max-w-xl text-center !py-10">
          <span className="text-6xl">🎉</span>
          <h2 className="mt-4 text-2xl font-black">礼品卡已生成！</h2>
          <p className="mt-2 text-sm text-[#1c2b39]/70">把礼品码发给收礼人，对方凭码领取并填写收货地址。</p>
          <p className="mx-auto mt-4 inline-block rounded-full bg-[#ffd93d] px-6 py-3 text-2xl font-black tracking-widest">{giftCode}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => { navigator.clipboard?.writeText(giftCode).then(() => setCopied(true)).catch(() => setCopied(false)); }}
              className="btn-primary flex-1"
            >{copied ? '已复制 ✓' : '复制礼品码'}</button>
            <button onClick={() => { setStep(1); setGiftCode(''); setCopied(false); setMockPaid(false); }} className="btn-ghost flex-1">再送一张</button>
          </div>
          <p className="mt-4 text-xs text-[#1c2b39]/60">
            {mockPaid
              ? `模拟支付（测试），未产生真实扣款 · 金额 ${fmt(amount)} · ${bundle.name}`
              : `金额 ${fmt(amount)} · ${bundle.name} · ${payMethod === 'alipay' ? '支付宝' : '微信支付'}（流程演示，收款人待设置）`}
          </p>
        </div>
      )}
      {mockPay && (
        <MockPayModal
          amountText={fmt(amount)}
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
