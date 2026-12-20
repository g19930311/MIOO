// MIOO 后端：Express + SQLite。
// 提供站点内容、价格、FAQ、评价、礼品订单与后台管理 API；生产模式下同时托管前端构建产物。
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const db = require('./db');
const { seed } = require('./seed');
const { configured, createPayment, verifyAlipayNotify, verifyWechatNotify, decryptWechatResource, mockEnabled } = require('./payment');
const { getClientId, credits: aiCredits, generate: generateAi } = require('./ai');

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

seed(db);

const app = express();
app.use(cors());
app.use(express.json({
  limit: '12mb',
  verify: (req, res, buffer) => { req.rawBody = buffer.toString('utf8'); },
}));
app.use(express.urlencoded({ extended: false }));
app.use('/uploads', express.static(UPLOAD_DIR));

// ---- 工具 ----
function getContent() {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('content');
  return row ? JSON.parse(row.value) : {};
}
function setContent(content) {
  db.prepare("INSERT INTO settings (key, value) VALUES ('content', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(content));
}
function giftCode() {
  return 'MIOO-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const row = db.prepare('SELECT token FROM sessions WHERE token = ?').get(token);
    if (!row) return res.status(401).json({ error: '会话已失效，请重新登录' });
    req.admin = payload;
    next();
  } catch {
    return res.status(401).json({ error: '登录已过期，请重新登录' });
  }
}

// ---- 公开接口 ----
app.get('/api/health', (req, res) => res.json({ ok: true, name: 'MIOO', time: new Date().toISOString() }));

app.get('/api/content', (req, res) => {
  const content = getContent();
  res.json({
    ...content,
    faqs: db.prepare('SELECT id, question, answer FROM faqs ORDER BY sort, id').all(),
    reviews: db.prepare('SELECT id, author, scene, rating, content FROM reviews ORDER BY sort, id').all(),
    images: Object.fromEntries(
      db.prepare('SELECT slot, file FROM image_slots').all().map((r) => [r.slot, r.file]),
    ),
  });
});

app.get('/api/images', (req, res) => {
  res.json(db.prepare('SELECT slot, label, file FROM image_slots ORDER BY rowid').all());
});

function newOrderId() {
  return `MIOO-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
}

function markPaid(orderId, providerTradeNo) {
  const tx = db.transaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) throw new Error('本地订单不存在');
    if (order.status === 'paid') return order;
    db.prepare("UPDATE orders SET status = 'paid', provider_trade_no = ?, paid_at = datetime('now', 'localtime'), updated_at = datetime('now', 'localtime') WHERE id = ? AND status = 'pending_payment'").run(providerTradeNo || '', orderId);
    if (order.kind === 'gift') {
      const gift = db.prepare("SELECT id, code FROM gift_orders WHERE payment_order_id = ? AND status IN ('pending_payment', 'created')").get(orderId);
      if (gift) db.prepare("UPDATE gift_orders SET code = ?, status = 'paid' WHERE id = ?").run(gift.code || giftCode(), gift.id);
    }
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  });
  return tx();
}

// 创建礼品订单，支付成功后才生成礼品码。
app.post('/api/gift-orders', (req, res) => {
  const { cardType, bundleId, toName, fromName, email, message, sendAt, payMethod, promoCode } = req.body || {};
  const content = getContent();
  const bundle = (content.gift_bundles || []).find((b) => b.id === bundleId);
  if (!bundle) return res.status(400).json({ error: '请选择礼品套装' });
  if (!['personalized', 'blank'].includes(cardType)) return res.status(400).json({ error: '请选择礼品卡类型' });
  let amount = bundle.price;
  if (promoCode && String(promoCode).trim().toUpperCase() === String(content.promo_code || 'GIFT20').toUpperCase()) {
    amount = Math.round(amount * (1 - (content.promo_discount ?? 0.2)));
  }
  if (!['alipay', 'wechat'].includes(payMethod)) return res.status(400).json({ error: '请选择支付方式' });
  const paymentOrderId = newOrderId();
  const info = db.prepare(
    `INSERT INTO gift_orders (code, card_type, size, bundle, amount, to_name, from_name, email, message, send_at, pay_method, status, payment_order_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?)`,
  ).run('', cardType, bundle.name, bundle.name, amount, toName || '', fromName || '', email || '', message || '', sendAt || '', payMethod, paymentOrderId);
  db.prepare(`INSERT INTO orders (id, kind, status, provider, amount, subject, description) VALUES (?, 'gift', 'pending_payment', ?, ?, ?, ?)`).run(paymentOrderId, payMethod, amount * 100, `MIOO 礼品卡 · ${bundle.name}`, message || 'MIOO 礼品卡订单');
  createPayment({ method: payMethod, outTradeNo: paymentOrderId, amount: amount * 100, subject: `MIOO 礼品卡 · ${bundle.name}`, description: message || 'MIOO 礼品卡订单' })
    .then((payment) => {
      if (payment.mock && payment.mockToken) {
        db.prepare('UPDATE orders SET mock_token = ?, is_mock = 1 WHERE id = ?').run(payment.mockToken, paymentOrderId);
      }
      res.json({ ok: true, amount, orderId: info.lastInsertRowid, paymentOrderId, ...payment });
    })
    .catch((error) => {
      db.prepare("UPDATE orders SET status = 'payment_error', updated_at = datetime('now', 'localtime') WHERE id = ?").run(paymentOrderId);
      res.status(503).json({ error: error.message });
    });
});

// 公开查询限流：礼品码只有 6 位十六进制，防枚举。同一 IP 10 分钟最多 20 次。
const lookupHits = new Map();
function lookupRateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const hits = (lookupHits.get(ip) || []).filter((t) => now - t < windowMs);
  if (hits.length >= 20) return res.status(429).json({ error: '查询太频繁，请稍后再试' });
  hits.push(now);
  lookupHits.set(ip, hits);
  if (lookupHits.size > 5000) {
    for (const [k, v] of lookupHits) if (!v.some((t) => now - t < windowMs)) lookupHits.delete(k);
  }
  next();
}

// 收礼人凭礼品码领取查询。
app.get('/api/gift-orders/:code', lookupRateLimit, (req, res) => {
  const row = db.prepare("SELECT code, card_type, bundle, amount, to_name, from_name, message, status, created_at FROM gift_orders WHERE code = ? AND status IN ('paid', 'claimed')").get(req.params.code.toUpperCase());
  if (!row) return res.status(404).json({ error: '礼品码不存在，请检查后重试' });
  res.json(row);
});

// 创建真实支付订单。商户未配置时明确失败，不返回演示支付结果。
app.post('/api/checkout', (req, res) => {
  const { size, quantity, promoCode, payMethod } = req.body || {};
  const content = getContent();
  const unit = content.prices?.[size];
  if (!unit) return res.status(400).json({ error: '请选择尺寸' });
  const qty = Math.max(1, Math.min(10, Number(quantity) || 1));
  let amount = unit * qty;
  if (promoCode && String(promoCode).trim().toUpperCase() === 'GIFT20') amount = Math.round(amount * 0.8);
  if (!['alipay', 'wechat'].includes(payMethod)) return res.status(400).json({ error: '请选择支付方式' });
  const paymentOrderId = newOrderId();
  db.prepare(`INSERT INTO orders (id, kind, status, provider, amount, subject, description) VALUES (?, 'custom', 'pending_payment', ?, ?, ?, ?)`)
    .run(paymentOrderId, payMethod, amount * 100, `MIOO ${size} 定制玩偶`, `MIOO ${size} 定制玩偶 ×${qty}`);
  createPayment({ method: payMethod, outTradeNo: paymentOrderId, amount: amount * 100, subject: `MIOO ${size} 定制玩偶`, description: `MIOO ${size} 定制玩偶 ×${qty}` })
    .then((payment) => {
      if (payment.mock && payment.mockToken) {
        db.prepare('UPDATE orders SET mock_token = ?, is_mock = 1 WHERE id = ?').run(payment.mockToken, paymentOrderId);
      }
      res.json({ ok: true, amount, payMethod, paymentOrderId, ...payment });
    })
    .catch((error) => {
      db.prepare("UPDATE orders SET status = 'payment_error', updated_at = datetime('now', 'localtime') WHERE id = ?").run(paymentOrderId);
      res.status(503).json({ error: error.message });
    });
});

app.get('/api/payments/:provider/status/:orderId', (req, res) => {
  const row = db.prepare('SELECT id, status, amount, provider, paid_at FROM orders WHERE id = ?').get(req.params.orderId);
  if (!row) return res.status(404).json({ error: '订单不存在' });
  res.json({ ...row, amount: Math.round(row.amount / 100) });
});

// ---- 模拟支付：仅 MOCK_PAYMENT=true 时可用，生产环境绝不开启 ----
app.post('/api/mock-pay/confirm', (req, res) => {
  if (!mockEnabled()) return res.status(400).json({ error: '模拟支付未开启' });
  const { paymentOrderId, mockToken } = req.body || {};
  if (!paymentOrderId || !mockToken) return res.status(400).json({ error: '缺少模拟支付凭证' });
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(paymentOrderId);
  if (!order) return res.status(404).json({ error: '订单不存在' });
  // 幂等：已支付且凭证匹配时直接返回当前状态，不重复处理、不重复生成礼品码。
  if (order.status === 'paid') {
    if (order.mock_token && order.mock_token !== mockToken) return res.status(400).json({ error: '模拟支付凭证无效' });
    const gift = order.kind === 'gift' ? db.prepare('SELECT code FROM gift_orders WHERE payment_order_id = ?').get(order.id) : null;
    return res.json({ ok: true, alreadyPaid: true, orderId: order.id, kind: order.kind, status: order.status, amount: Math.round(order.amount / 100), giftCode: gift?.code || '' });
  }
  if (order.status !== 'pending_payment') return res.status(400).json({ error: '订单当前状态不可确认支付' });
  if (!order.mock_token || order.mock_token !== mockToken) return res.status(400).json({ error: '模拟支付凭证无效' });
  const paid = markPaid(order.id, `MOCK-${String(mockToken).slice(0, 12)}`);
  const gift = order.kind === 'gift' ? db.prepare('SELECT code FROM gift_orders WHERE payment_order_id = ?').get(order.id) : null;
  res.json({ ok: true, orderId: paid.id, kind: paid.kind, status: paid.status, amount: Math.round(paid.amount / 100), giftCode: gift?.code || '' });
});

// ---- 订单状态公开查询：凭礼品码或订单号，只返回必要字段，不含隐私信息 ----
const PRODUCTION_STATUSES = ['pending_production', 'producing', 'shipped', 'completed'];
const PRODUCTION_STATUS_LABELS = { pending_production: '待制作', producing: '制作中', shipped: '已发货', completed: '已完成' };

app.get('/api/order-status', lookupRateLimit, (req, res) => {
  const { code, orderId } = req.query || {};
  let order = null;
  let gift = null;
  if (code) {
    gift = db.prepare('SELECT * FROM gift_orders WHERE code = ?').get(String(code).toUpperCase());
    if (!gift) return res.status(404).json({ error: '未找到该订单' });
    order = db.prepare('SELECT * FROM orders WHERE id = ?').get(gift.payment_order_id);
  } else if (orderId) {
    order = db.prepare('SELECT * FROM orders WHERE id = ?').get(String(orderId));
    if (!order) return res.status(404).json({ error: '未找到该订单' });
    gift = db.prepare('SELECT * FROM gift_orders WHERE payment_order_id = ?').get(order.id);
  } else {
    return res.status(400).json({ error: '请提供礼品码或订单号' });
  }
  if (!order) return res.status(404).json({ error: '未找到该订单' });
  // orders.amount 统一存分（与支付宝/微信回调校验一致），对外按元返回。
  const amountYuan = Math.round(order.amount / 100);
  res.json({
    orderId: order.id,
    kind: order.kind,
    name: gift ? gift.bundle : order.subject,
    amount: amountYuan,
    payStatus: order.status,
    productionStatus: order.production_status || 'pending_production',
    productionStatusLabel: PRODUCTION_STATUS_LABELS[order.production_status] || '待制作',
    trackingNo: order.tracking_no || '',
    giftCode: gift?.code || '',
    createdAt: order.created_at,
  });
});

app.post('/api/payments/alipay/notify', (req, res) => {
  try {
    if (!verifyAlipayNotify(req.body)) return res.status(400).send('failure');
    if (req.body.trade_status !== 'TRADE_SUCCESS' && req.body.trade_status !== 'TRADE_FINISHED') return res.send('success');
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.body.out_trade_no);
    if (!order || Number(req.body.total_amount) !== Number((order.amount / 100).toFixed(2))) return res.status(400).send('failure');
    markPaid(order.id, req.body.trade_no);
    res.send('success');
  } catch (error) {
    console.error('支付宝回调处理失败:', error.message);
    res.status(500).send('failure');
  }
});

app.post('/api/payments/wechat/notify', async (req, res) => {
  try {
    const rawBody = req.rawBody || JSON.stringify(req.body);
    const ok = await verifyWechatNotify({ headers: req.headers, rawBody });
    if (!ok) return res.status(400).json({ code: 'FAIL', message: '验签失败' });
    const resource = decryptWechatResource(req.body.resource);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(resource.out_trade_no);
    if (!order || resource.mchid !== process.env.WECHAT_MCH_ID || resource.trade_state !== 'SUCCESS' || Number(resource.amount?.total) !== order.amount) {
      return res.status(400).json({ code: 'FAIL', message: '订单校验失败' });
    }
    markPaid(order.id, resource.transaction_id);
    res.status(200).end();
  } catch (error) {
    console.error('微信支付回调处理失败:', error.message);
    res.status(500).json({ code: 'FAIL', message: '处理失败' });
  }
});

const aiUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype)),
  limits: { fileSize: 10 * 1024 * 1024 },
});
app.get('/api/ai/credits', (req, res) => {
  try {
    const clientId = getClientId(req.headers['x-mioo-client-id']);
    res.json(aiCredits(db, clientId));
  } catch (error) { res.status(400).json({ error: error.message }); }
});
app.get('/api/ai/generations/:id', (req, res) => {
  try {
    const clientId = getClientId(req.headers['x-mioo-client-id']);
    const row = db.prepare('SELECT id, status, result_file, revised_prompt, error, created_at, updated_at FROM ai_generations WHERE id = ? AND client_id = ?').get(req.params.id, clientId);
    if (!row) return res.status(404).json({ error: '生成记录不存在' });
    res.json(row);
  } catch (error) { res.status(400).json({ error: error.message }); }
});
app.post('/api/ai/generate', aiUpload.single('image'), async (req, res) => {
  try {
    const clientId = getClientId(req.headers['x-mioo-client-id']);
    const result = await generateAi({ db, clientId, description: req.body.description, file: req.file });
    res.json({ ok: true, ...result });
  } catch (error) {
    const status = /额度不足|缺少有效|未配置/.test(error.message) ? 400 : 502;
    res.status(status).json({ error: error.message || 'AI 生成失败' });
  }
});

// ---- 后台接口 ----
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const admin = db.prepare('SELECT * FROM admin WHERE id = 1').get();
  if (!admin || admin.username !== username || !bcrypt.compareSync(String(password || ''), admin.password_hash)) {
    return res.status(401).json({ error: '账号或密码不正确' });
  }
  const token = jwt.sign({ username: admin.username }, JWT_SECRET, { expiresIn: '12h' });
  db.prepare('INSERT INTO sessions (token) VALUES (?)').run(token);
  res.json({ ok: true, token, mustChangePassword: !!admin.must_change_password });
});

app.post('/api/admin/logout', auth, (req, res) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  res.json({ ok: true });
});

app.get('/api/admin/me', auth, (req, res) => {
  const admin = db.prepare('SELECT username, must_change_password FROM admin WHERE id = 1').get();
  res.json({ username: admin.username, mustChangePassword: !!admin.must_change_password });
});

// 修改后台账号密码：改完后登出全部其他会话。
app.post('/api/admin/change-account', auth, (req, res) => {
  const { currentPassword, newUsername, newPassword } = req.body || {};
  const admin = db.prepare('SELECT * FROM admin WHERE id = 1').get();
  if (!bcrypt.compareSync(String(currentPassword || ''), admin.password_hash)) {
    return res.status(400).json({ error: '当前密码不正确' });
  }
  if (!newUsername || String(newUsername).trim().length < 3) return res.status(400).json({ error: '新账号至少 3 个字符' });
  if (!newPassword || String(newPassword).length < 8) return res.status(400).json({ error: '新密码至少 8 位' });
  const hash = bcrypt.hashSync(String(newPassword), 10);
  db.prepare('UPDATE admin SET username = ?, password_hash = ?, must_change_password = 0 WHERE id = 1').run(String(newUsername).trim(), hash);
  db.prepare('DELETE FROM sessions').run();
  res.json({ ok: true, message: '账号密码已修改，请重新登录' });
});

app.get('/api/admin/gift-orders', auth, (req, res) => {
  res.json(db.prepare(`
    SELECT g.*, o.status AS pay_status, o.production_status, o.tracking_no, COALESCE(o.is_mock, 0) AS is_mock
    FROM gift_orders g LEFT JOIN orders o ON o.id = g.payment_order_id
    ORDER BY g.id DESC
  `).all());
});

// 全部订单（定制 + 礼品），含制作状态与快递单号。
app.get('/api/admin/orders', auth, (req, res) => {
  res.json(db.prepare(`
    SELECT o.id, o.kind, o.status, o.provider, o.amount, o.subject, o.description,
           o.provider_trade_no, o.created_at, o.paid_at, o.updated_at,
           o.production_status, o.tracking_no, o.is_mock,
           g.code AS gift_code, g.bundle AS gift_bundle
    FROM orders o LEFT JOIN gift_orders g ON g.payment_order_id = o.id
    ORDER BY o.created_at DESC, o.id DESC
  `).all());
});

// 修改制作状态与快递单号。
app.put('/api/admin/orders/:id/production', auth, (req, res) => {
  const { productionStatus, trackingNo } = req.body || {};
  if (!PRODUCTION_STATUSES.includes(productionStatus)) return res.status(400).json({ error: '制作状态不正确' });
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: '订单不存在' });
  const tracking = String(trackingNo || '').trim().slice(0, 64) || order.tracking_no || '';
  const currentIdx = PRODUCTION_STATUSES.indexOf(order.production_status || 'pending_production');
  const nextIdx = PRODUCTION_STATUSES.indexOf(productionStatus);
  if (nextIdx < currentIdx) return res.status(400).json({ error: '制作状态只能往前推进，不能回退' });
  if ((productionStatus === 'shipped' || productionStatus === 'completed') && !tracking) {
    return res.status(400).json({ error: '填了快递单号才能置为已发货' });
  }
  db.prepare("UPDATE orders SET production_status = ?, tracking_no = ?, updated_at = datetime('now', 'localtime') WHERE id = ?").run(productionStatus, tracking, order.id);
  const { mock_token, ...safeOrder } = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
  res.json(safeOrder);
});

app.put('/api/admin/content', auth, (req, res) => {
  const next = req.body || {};
  const current = getContent();
  setContent({ ...current, ...next });
  res.json({ ok: true });
});

app.put('/api/admin/faqs', auth, (req, res) => {
  const faqs = req.body?.faqs;
  if (!Array.isArray(faqs)) return res.status(400).json({ error: 'faqs 应为数组' });
  db.prepare('DELETE FROM faqs').run();
  const ins = db.prepare('INSERT INTO faqs (question, answer, sort) VALUES (?, ?, ?)');
  faqs.forEach((f, i) => ins.run(f.question || '', f.answer || '', i + 1));
  res.json({ ok: true });
});

app.put('/api/admin/reviews', auth, (req, res) => {
  const reviews = req.body?.reviews;
  if (!Array.isArray(reviews)) return res.status(400).json({ error: 'reviews 应为数组' });
  db.prepare('DELETE FROM reviews').run();
  const ins = db.prepare('INSERT INTO reviews (author, scene, rating, content, sort) VALUES (?, ?, ?, ?, ?)');
  reviews.forEach((r, i) => ins.run(r.author || '', r.scene || '', Number(r.rating) || 5, r.content || '', i + 1));
  res.json({ ok: true });
});

// 图片上传：只接受图片，按图位保存，返回可访问地址。
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^A-Za-z0-9._-]/g, '_')}`),
  }),
  fileFilter: (req, file, cb) => cb(null, /^image\//.test(file.mimetype)),
  limits: { fileSize: 8 * 1024 * 1024 },
});
app.post('/api/admin/upload/:slot', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请上传图片文件（JPG / PNG / WebP，≤ 8 MB）' });
  const slot = req.params.slot;
  const exists = db.prepare('SELECT slot FROM image_slots WHERE slot = ?').get(slot);
  if (!exists) return res.status(400).json({ error: '图片位不存在' });
  const file = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE image_slots SET file = ? WHERE slot = ?').run(file, slot);
  res.json({ ok: true, file });
});

app.post('/api/admin/images/:slot/reset', auth, (req, res) => {
  const { IMAGE_SLOTS } = require('./seed');
  const def = IMAGE_SLOTS.find(([s]) => s === req.params.slot);
  if (!def) return res.status(400).json({ error: '图片位不存在' });
  db.prepare('UPDATE image_slots SET file = ? WHERE slot = ?').run(def[2], req.params.slot);
  res.json({ ok: true, file: def[2] });
});

// ---- 生产模式：托管前端构建产物 ----
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`MIOO 服务已启动：http://localhost:${PORT}`);
  console.log(`API 健康检查：http://localhost:${PORT}/api/health`);
});
