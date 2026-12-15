import { useState } from 'react';
import { fetchOrderStatus, type OrderStatusResult } from '../api';
import { fmt } from '../data';

// 订单状态查询弹窗：凭礼品码或订单号查询，展示制作进度时间线与快递单号。
const TIMELINE = [
  { id: 'pending_payment', label: '待支付' },
  { id: 'pending_production', label: '待制作' },
  { id: 'producing', label: '制作中' },
  { id: 'shipped', label: '已发货' },
  { id: 'completed', label: '已完成' },
] as const;

function currentStepIndex(data: OrderStatusResult): number {
  if (data.payStatus !== 'paid') return 0;
  const idx = TIMELINE.findIndex((t) => t.id === data.productionStatus);
  return idx >= 1 ? idx : 1;
}

export default function OrderStatus({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<OrderStatusResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  async function handleQuery() {
    const q = query.trim();
    if (!q) { setError('请输入礼品码或订单号'); return; }
    setError(''); setResult(null); setBusy(true);
    // 礼品码格式 MIOO-XXXXXX（6 位），订单号格式 MIOO-时间戳-随机串；先按格式查，查不到再换另一种。
    const isGiftCode = /^MIOO-[0-9A-F]{6}$/i.test(q);
    const attempts: { code?: string; orderId?: string }[] = isGiftCode
      ? [{ code: q }, { orderId: q }]
      : [{ orderId: q }, { code: q }];
    try {
      setResult(await fetchOrderStatus(attempts[0]));
    } catch {
      try {
        setResult(await fetchOrderStatus(attempts[1]));
      } catch (e2) {
        setError(e2 instanceof Error ? e2.message : '查询失败');
      }
    } finally {
      setBusy(false);
    }
  }

  const step = result ? currentStepIndex(result) : -1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="card max-h-[85vh] w-full max-w-lg overflow-y-auto !p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black">查订单</h3>
          <button onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e3f3fd] text-lg font-black" aria-label="关闭">×</button>
        </div>
        <p className="mt-1 text-sm text-[#1c2b39]/70">输入礼品码或订单号，查看制作进度与快递单号。</p>
        <div className="mt-4 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleQuery(); }}
            placeholder="礼品码（如 MIOO-XXXXXX）或订单号"
            className="input flex-1"
          />
          <button onClick={handleQuery} disabled={busy} className="btn-primary !px-4 disabled:opacity-60">
            {busy ? '查询中…' : '查询'}
          </button>
        </div>
        {error && <p className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        {result && (
          <div className="mt-4">
            <div className="rounded-2xl bg-[#e3f3fd] p-4 text-sm">
              <p className="flex justify-between"><span>商品</span><span className="font-bold">{result.name}</span></p>
              <p className="mt-1 flex justify-between"><span>金额</span><span className="font-bold">{fmt(result.amount)}</span></p>
              <p className="mt-1 flex justify-between"><span>支付状态</span><span className="font-bold">{result.payStatus === 'paid' ? '已支付' : result.payStatus === 'payment_error' ? '支付失败' : '待支付'}</span></p>
              <p className="mt-1 flex justify-between"><span>下单时间</span><span>{result.createdAt}</span></p>
              {result.giftCode && <p className="mt-1 flex justify-between"><span>礼品码</span><span className="font-bold">{result.giftCode}</span></p>}
            </div>
            <div className="mt-4 space-y-0">
              {TIMELINE.map((t, i) => (
                <div key={t.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${i <= step ? 'bg-[#ffd93d]' : 'bg-[#dbe9f5] text-[#1c2b39]/50'}`}>
                      {i <= step ? '✓' : i + 1}
                    </span>
                    {i < TIMELINE.length - 1 && <span className={`w-0.5 flex-1 ${i < step ? 'bg-[#ffd93d]' : 'bg-[#dbe9f5]'}`} style={{ minHeight: 20 }} />}
                  </div>
                  <p className={`pb-4 pt-1.5 text-sm font-bold ${i <= step ? '' : 'text-[#1c2b39]/45'}`}>
                    {t.label}
                    {t.id === 'shipped' && result.trackingNo && i <= step && (
                      <span className="mt-1 block text-xs font-normal text-[#1c2b39]/70">快递单号：{result.trackingNo}</span>
                    )}
                  </p>
                </div>
              ))}
            </div>
            {result.productionStatus === 'shipped' && !result.trackingNo && (
              <p className="text-xs text-[#1c2b39]/60">已发货，快递单号稍后由客服补录。</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
