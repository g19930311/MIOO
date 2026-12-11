// MIOO 后端：Express + SQLite。
// 提供站点内容、价格、FAQ、评价、礼品订单与后台管理 API；生产模式下同时托管前端构建产物。
// 支付说明：POST /api/checkout 目前为流程演示（返回待支付状态，收款人「待设置」）。
// 正式接入支付宝 / 微信支付商户后，在该接口内调用对应 SDK 即可。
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

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

seed(db);

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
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

// 创建礼品订单，返回礼品码。金额按后端价格表重新计算，不信任前端传来的金额。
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
  const code = giftCode();
  const info = db.prepare(
    `INSERT INTO gift_orders (code, card_type, size, bundle, amount, to_name, from_name, email, message, send_at, pay_method)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(code, cardType, bundle.name, bundle.name, amount, toName || '', fromName || '', email || '', message || '', sendAt || '', payMethod || '');
  res.json({ ok: true, code, amount, orderId: info.lastInsertRowid });
});

// 收礼人凭礼品码领取查询。
app.get('/api/gift-orders/:code', (req, res) => {
  const row = db.prepare('SELECT code, card_type, bundle, amount, to_name, from_name, message, status, created_at FROM gift_orders WHERE code = ?').get(req.params.code.toUpperCase());
  if (!row) return res.status(404).json({ error: '礼品码不存在，请检查后重试' });
  res.json(row);
});

// 结算（流程演示）：返回应付金额与「待设置」收款提示，不发起真实扣款。
// 正式接入时，在此处调用支付宝 / 微信支付 SDK 创建订单并返回支付链接 / 二维码。
app.post('/api/checkout', (req, res) => {
  const { size, quantity, promoCode, payMethod } = req.body || {};
  const content = getContent();
  const unit = content.prices?.[size];
  if (!unit) return res.status(400).json({ error: '请选择尺寸' });
  const qty = Math.max(1, Math.min(10, Number(quantity) || 1));
  let amount = unit * qty;
  if (promoCode && String(promoCode).trim().toUpperCase() === 'GIFT20') amount = Math.round(amount * 0.8);
  res.json({
    ok: true,
    amount,
    payMethod: payMethod || 'alipay',
    payee: '待设置',
    demo: true,
    note: '支付为流程演示，收款商户尚未接入，收款人待设置。',
  });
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
  res.json(db.prepare('SELECT * FROM gift_orders ORDER BY id DESC').all());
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
