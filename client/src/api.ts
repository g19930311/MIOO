// 后端接口封装。开发时 Vite 会把 /api 代理到 http://localhost:4000。
export interface SiteContent {
  hero_title?: string;
  hero_subtitle?: string;
  hero_note?: string;
  prices?: Record<string, number>;
  gift_bundles?: { id: string; name: string; price: number }[];
  promo_code?: string;
  promo_discount?: number;
  faqs?: { id: number; question: string; answer: string }[];
  reviews?: { id: number; author: string; scene: string; rating: number; content: string }[];
  images?: Record<string, string>;
}

export async function fetchContent(): Promise<SiteContent | null> {
  try {
    const r = await fetch('/api/content');
    if (!r.ok) return null;
    return (await r.json()) as SiteContent;
  } catch {
    return null;
  }
}

export async function createGiftOrder(payload: Record<string, unknown>) {
  const r = await fetch('/api/gift-orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '下单失败');
  return data as { ok: boolean; code?: string; amount: number; orderId: number; paymentOrderId: string; provider: 'alipay' | 'wechat'; checkoutUrl?: string; codeUrl?: string; mock?: boolean; mockToken?: string };
}

export async function claimGift(code: string) {
  const r = await fetch(`/api/gift-orders/${encodeURIComponent(code.trim())}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '查询失败');
  return data;
}

export async function checkout(payload: Record<string, unknown>) {
  const r = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '结算失败');
  return data as { ok: boolean; amount: number; payMethod: string; paymentOrderId: string; checkoutUrl?: string; codeUrl?: string; mock?: boolean; mockToken?: string };
}

// 模拟支付确认：仅 MOCK_PAYMENT=true 的演示环境可用。
export async function confirmMockPay(paymentOrderId: string, mockToken: string) {
  const r = await fetch('/api/mock-pay/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentOrderId, mockToken }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '模拟支付确认失败');
  return data as { ok: boolean; alreadyPaid?: boolean; orderId: string; kind: string; status: string; amount: number; giftCode?: string };
}

export interface OrderStatusResult {
  orderId: string;
  kind: string;
  name: string;
  amount: number;
  payStatus: string;
  productionStatus: string;
  productionStatusLabel: string;
  trackingNo: string;
  giftCode: string;
  createdAt: string;
}

// 公开订单状态查询：凭礼品码或订单号。
export async function fetchOrderStatus(params: { code?: string; orderId?: string }) {
  const q = new URLSearchParams();
  if (params.code) q.set('code', params.code.trim());
  if (params.orderId) q.set('orderId', params.orderId.trim());
  const r = await fetch(`/api/order-status?${q.toString()}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '查询失败');
  return data as OrderStatusResult;
}

function aiClientId() {
  let id = localStorage.getItem('mioo_ai_client_id');
  if (!id) {
    id = `${crypto.randomUUID()}${crypto.randomUUID()}`;
    localStorage.setItem('mioo_ai_client_id', id);
  }
  return id;
}

export async function fetchAiCredits() {
  const r = await fetch('/api/ai/credits', { headers: { 'X-MIOO-Client-Id': aiClientId() } });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '读取 AI 额度失败');
  return data as { credits: number; total_generated: number };
}

export async function generateAiPreview(file: File | null, description: string) {
  const fd = new FormData();
  if (file) fd.append('image', file);
  fd.append('description', description);
  const r = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: { 'X-MIOO-Client-Id': aiClientId() },
    body: fd,
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'AI 生成失败');
  return data as { ok: boolean; id: string; status: string; file: string; credits: { credits: number; total_generated: number } };
}

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem('mioo_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function adminLogin(username: string, password: string) {
  const r = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '登录失败');
  localStorage.setItem('mioo_admin_token', data.token);
  return data as { ok: boolean; token: string; mustChangePassword: boolean };
}

export async function adminMe() {
  const r = await fetch('/api/admin/me', { headers: authHeaders() });
  if (!r.ok) throw new Error('未登录');
  return r.json();
}

export async function adminGiftOrders() {
  const r = await fetch('/api/admin/gift-orders', { headers: authHeaders() });
  if (!r.ok) throw new Error('加载失败');
  return r.json();
}

export async function adminOrders() {
  const r = await fetch('/api/admin/orders', { headers: authHeaders() });
  if (!r.ok) throw new Error('加载失败');
  return r.json();
}

export async function adminUpdateProduction(orderId: string, productionStatus: string, trackingNo: string) {
  const r = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/production`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ productionStatus, trackingNo }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '保存失败');
  return data;
}

export async function adminSaveContent(content: Record<string, unknown>) {
  const r = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(content),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '保存失败');
  return data;
}

export async function adminSaveFaqs(faqs: { question: string; answer: string }[]) {
  const r = await fetch('/api/admin/faqs', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ faqs }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '保存失败');
  return data;
}

export async function adminSaveReviews(reviews: { author: string; scene: string; rating: number; content: string }[]) {
  const r = await fetch('/api/admin/reviews', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ reviews }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '保存失败');
  return data;
}

export async function adminChangeAccount(currentPassword: string, newUsername: string, newPassword: string) {
  const r = await fetch('/api/admin/change-account', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ currentPassword, newUsername, newPassword }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '修改失败');
  localStorage.removeItem('mioo_admin_token');
  return data;
}

export async function adminUploadImage(slot: string, file: File) {
  const fd = new FormData();
  fd.append('image', file);
  const r = await fetch(`/api/admin/upload/${encodeURIComponent(slot)}`, {
    method: 'POST',
    headers: authHeaders(),
    body: fd,
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '上传失败');
  return data as { ok: boolean; file: string };
}

export async function adminResetImage(slot: string) {
  const r = await fetch(`/api/admin/images/${encodeURIComponent(slot)}/reset`, {
    method: 'POST',
    headers: authHeaders(),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || '恢复失败');
  return data;
}

export async function fetchImageSlots() {
  const r = await fetch('/api/images');
  if (!r.ok) return [];
  return (await r.json()) as { slot: string; label: string; file: string }[];
}
