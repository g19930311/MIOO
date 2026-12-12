const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const OpenAI = require('openai');
const { toFile } = require('openai/uploads');

const AI_COST = Math.max(1, Number(process.env.AI_GENERATION_COST || 1));
const DEFAULT_CREDITS = Math.max(0, Number(process.env.AI_FREE_CREDITS || 10));
let client;

function getClient() {
  if (!process.env.OPENAI_API_KEY) throw new Error('AI 服务未配置 OPENAI_API_KEY');
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

function getClientId(value) {
  const id = String(value || '').trim();
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(id)) throw new Error('缺少有效的 AI 客户标识');
  return id;
}

function ensureAccount(db, clientId) {
  db.prepare('INSERT OR IGNORE INTO ai_accounts (client_id, credits, total_generated) VALUES (?, ?, 0)').run(clientId, DEFAULT_CREDITS);
}

function credits(db, clientId) {
  ensureAccount(db, clientId);
  return db.prepare('SELECT credits, total_generated FROM ai_accounts WHERE client_id = ?').get(clientId);
}

function reserve(db, clientId, prompt, model) {
  ensureAccount(db, clientId);
  const generationId = crypto.randomUUID();
  const tx = db.transaction(() => {
    const account = db.prepare('SELECT credits FROM ai_accounts WHERE client_id = ?').get(clientId);
    if (!account || account.credits < AI_COST) throw new Error('AI 额度不足');
    db.prepare('UPDATE ai_accounts SET credits = credits - ? WHERE client_id = ?').run(AI_COST, clientId);
    db.prepare(`INSERT INTO ai_generations (id, client_id, status, prompt, model, credits_cost) VALUES (?, ?, 'processing', ?, ?, ?)`).run(generationId, clientId, prompt, model, AI_COST);
  });
  tx();
  return generationId;
}

function refund(db, generationId, error) {
  const tx = db.transaction(() => {
    const row = db.prepare('SELECT client_id, credits_cost, status FROM ai_generations WHERE id = ?').get(generationId);
    if (!row || row.status !== 'processing') return;
    db.prepare('UPDATE ai_generations SET status = \'failed\', error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(String(error).slice(0, 1000), generationId);
    db.prepare('UPDATE ai_accounts SET credits = credits + ? WHERE client_id = ?').run(row.credits_cost, row.client_id);
  });
  tx();
}

function complete(db, generationId, outputPath, revisedPrompt) {
  const tx = db.transaction(() => {
    const row = db.prepare('SELECT client_id FROM ai_generations WHERE id = ?').get(generationId);
    db.prepare(`UPDATE ai_generations SET status = 'completed', result_file = ?, revised_prompt = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(outputPath, revisedPrompt || '', generationId);
    if (row) db.prepare('UPDATE ai_accounts SET total_generated = total_generated + 1, updated_at = CURRENT_TIMESTAMP WHERE client_id = ?').run(row.client_id);
  });
  tx();
}

function buildPrompt(description) {
  const input = String(description || '').trim();
  if (!input) throw new Error('请先上传照片或填写文字描述');
  return `将输入内容制作成 MIOO 的照片定制涂鸦风玩偶预览。保留人物或宠物的可识别特征、服装主色和姿态，生成单个完整的收藏级 3D 玩偶效果图，圆润比例，干净浅蓝背景，柔和棚拍光线，主体居中，适合后续树脂 3D 打印参考。不要添加文字、Logo、品牌名、水印或额外人物。用户描述：${input}`;
}

async function generate({ db, clientId, description, file }) {
  const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2';
  const prompt = buildPrompt(description || (file && '根据上传照片制作涂鸦风玩偶预览'));
  const generationId = reserve(db, clientId, prompt, model);
  const generationDir = path.join(process.env.AI_STORAGE_DIR || path.join(process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads'), 'generations'));
  fs.mkdirSync(generationDir, { recursive: true });
  const outputName = `${generationId}.png`;
  const absoluteOutput = path.join(generationDir, outputName);
  const publicOutput = `/uploads/generations/${outputName}`;

  try {
    const input = file ? await toFile(file.buffer, file.originalname, { type: file.mimetype }) : null;
    const response = input
      ? await getClient().images.edit({ model, image: input, prompt, size: '1024x1024', quality: process.env.OPENAI_IMAGE_QUALITY || 'medium' })
      : await getClient().images.generate({ model, prompt, size: '1024x1024', quality: process.env.OPENAI_IMAGE_QUALITY || 'medium' });
    const image = response.data?.[0];
    if (!image?.b64_json) throw new Error('AI 服务没有返回图片数据');
    fs.writeFileSync(absoluteOutput, Buffer.from(image.b64_json, 'base64'), { mode: 0o600 });
    complete(db, generationId, publicOutput, image.revised_prompt || '');
    return { id: generationId, status: 'completed', file: publicOutput, revisedPrompt: image.revised_prompt || '', credits: credits(db, clientId) };
  } catch (error) {
    refund(db, generationId, error.message || 'AI 生成失败');
    throw error;
  }
}

module.exports = { getClientId, credits, generate, AI_COST, DEFAULT_CREDITS };
