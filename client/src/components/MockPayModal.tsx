// 模拟支付收银台弹窗：仅 MOCK_PAYMENT=true 的演示 / 测试环境出现。
// 明确标注“模拟支付（测试）”，不产生真实扣款。
export default function MockPayModal({
  amountText,
  payMethod,
  orderId,
  busy,
  onConfirm,
  onCancel,
}: {
  amountText: string;
  payMethod: 'alipay' | 'wechat';
  orderId: string;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onCancel}>
      <div className="card w-full max-w-md !p-6" onClick={(e) => e.stopPropagation()}>
        <p className="inline-block rounded-full bg-[#ffd93d] px-3 py-1 text-xs font-black">模拟支付（测试）</p>
        <h3 className="mt-3 text-xl font-black">模拟支付收银台</h3>
        <p className="mt-1 text-sm text-[#1c2b39]/70">这是演示环境的模拟支付，不会产生真实扣款，也不会调用支付宝 / 微信。</p>
        <div className="mt-4 space-y-1 rounded-2xl bg-[#e3f3fd] p-4 text-sm">
          <p className="flex justify-between"><span>应付金额</span><span className="text-lg font-black">{amountText}</span></p>
          <p className="flex justify-between"><span>支付方式</span><span className="font-bold">{payMethod === 'alipay' ? '支付宝（模拟）' : '微信支付（模拟）'}</span></p>
          <p className="flex justify-between"><span>订单号</span><span className="break-all font-bold">{orderId}</span></p>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button onClick={onConfirm} disabled={busy} className="btn-primary flex-1 disabled:opacity-60">
            {busy ? '确认中…' : '模拟支付成功'}
          </button>
          <button onClick={onCancel} disabled={busy} className="btn-ghost flex-1 disabled:opacity-60">取消</button>
        </div>
      </div>
    </div>
  );
}
