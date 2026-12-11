// 种子数据：价格、FAQ、评价、图片位、站点文案。
// 评价与作品墙内容在未替换为真实买家内容前均标注为「示例」，见 README。
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const DEFAULT_CONTENT = {
  hero_title: '把照片，变成可以抱在手里的玩偶',
  hero_subtitle: '上传一张照片或写一段描述，免费看预览、无限微调，满意了再下单。手工上色、全彩树脂，按需制作。',
  hero_note: '制作周期 5–8 个工作日 · 顺丰包邮',
  prices: {
    '7.6cm': 569,
    '10cm': 835,
    keychain: 279,
  },
  gift_bundles: [
    { id: 'keychain-1', name: '钥匙扣礼盒 ×1', price: 319 },
    { id: 's-1', name: '7.6 cm 玩偶 ×1', price: 569 },
    { id: 's-2', name: '7.6 cm 玩偶 ×2', price: 1039 },
    { id: 'm-1', name: '10 cm 玩偶 ×1', price: 835 },
    { id: 'm-2', name: '10 cm 玩偶 ×2', price: 1549 },
    { id: 'family-3', name: '家庭套装 7.6 cm ×3', price: 1649 },
  ],
  promo_code: 'GIFT20',
  promo_discount: 0.2,
};

const DEFAULT_FAQS = [
  { question: '玩偶是怎么做出来的？', answer: '上传照片或写一段文字描述，我们的设计师会先做一个涂鸦风 3D 预览给你确认，确认满意后用全彩树脂 3D 打印、手工打磨上色，再打包发出。', sort: 1 },
  { question: '预览不满意可以改吗？', answer: '可以。预览免费、无限微调，改到你满意为止；只有确认下单后才开始制作和收费。', sort: 2 },
  { question: '要做多久？什么时候发货？', answer: '常规制作周期 5–8 个工作日，节假日高峰期为 10–12 个工作日。做好后顺丰包邮发出，定制商品为按需制作。', sort: 3 },
  { question: '礼品卡怎么用？', answer: '下单时选择个性化礼品卡或空白礼品卡，填好收礼人、祝福语和发送时间，支付后会生成一个礼品码。收礼人凭礼品码在本站领取，自己填写收货地址。', sort: 4 },
  { question: '支持哪些支付方式？', answer: '支持支付宝和微信支付。收款商户正在接入中，收款人目前显示为「待设置」，正式收款前请在后台确认商户信息。', sort: 5 },
  { question: '可以退换吗？', answer: '定制商品为按需制作，不支持无理由退换。如果收到破损或发错的商品，请在收货 14 天内联系客服，我们会免费补发。', sort: 6 },
  { question: '玩偶适合小朋友玩吗？', answer: '玩偶是收藏展示品，含有小零件，不适合低龄儿童玩耍，请放在儿童接触不到的地方展示。', sort: 7 },
];

const DEFAULT_REVIEWS = [
  { author: '示例用户 · 婚礼', scene: '婚礼', rating: 5, content: '把婚纱照做成了两个小人，摆在家里每天都看得到，新娘的捧花细节都做出来了。', sort: 1 },
  { author: '示例用户 · 宠物', scene: '宠物', rating: 5, content: '我家狗子的毛衣和表情都还原了，收到的时候盒子也很好看，送朋友很有面子。', sort: 2 },
  { author: '示例用户 · 家庭', scene: '家庭', rating: 5, content: '一家四口整整齐齐，孩子抱着螃蟹的样子太可爱了，预览改了两次，客服都很有耐心。', sort: 3 },
  { author: '示例用户 · 宝宝', scene: '宝宝', rating: 5, content: '牛油果连体衣的宝宝玩偶，颜色很正，做工比想象中细致，准备再做一个送姥姥。', sort: 4 },
];

// 25 个图片位：前端默认图 + 后台可替换的图位。文件名为 client/public/assets 下的实拍图。
const IMAGE_SLOTS = [
  ['hero', '首页 Hero（婚礼双人）', '/assets/hero-wedding.jpg'],
  ['scene-baby', '场景：宝宝', '/assets/baby-avocado.webp'],
  ['scene-couple', '场景：情侣', '/assets/couple-lock.jpg'],
  ['scene-family', '场景：家庭', '/assets/family-table.jpg'],
  ['scene-fashion', '场景：时尚', '/assets/girl-beret.webp'],
  ['scene-parent', '场景：父母', '/assets/grandma-dog.webp'],
  ['scene-dad', '场景：爸爸', '/assets/dad-beard.webp'],
  ['scene-wedding', '场景：婚礼', '/assets/bride-solo.webp'],
  ['scene-pet', '场景：宠物', '/assets/dog-sweater.png'],
  ['size-trio', '尺寸对比（三只 + 钥匙扣）', '/assets/size-trio.jpg'],
  ['unboxing', '实拍展示（照片变玩偶）', '/assets/unboxing-dog.png'],
  ['gift-couple', '礼品：心锁情侣', '/assets/couple-lock.jpg'],
  ['best-1', '每周最佳 1：婚礼双人', '/assets/hero-wedding.jpg'],
  ['best-2', '每周最佳 2：抱贝斯女孩', '/assets/girl-guitar.jpg'],
  ['best-3', '每周最佳 3：肩扛猫咪', '/assets/man-cat.webp'],
  ['best-4', '每周最佳 4：抱螃蟹男孩', '/assets/boy-crab.webp'],
  ['best-5', '每周最佳 5：爷爷抱狗', '/assets/grandpa-dog.webp'],
  ['best-6', '每周最佳 6：时髦母女猫', '/assets/woman-cats.webp'],
  ['create-1', '创作示例 1：纹身男', '/assets/man-tattoo.webp'],
  ['create-2', '创作示例 2：贝雷帽女孩', '/assets/girl-beret.webp'],
  ['create-3', '创作示例 3：黑西装男', '/assets/man-suit.webp'],
  ['create-4', '创作示例 4：羽绒服男', '/assets/man-puffer.webp'],
  ['create-5', '创作示例 5：戴头盔男孩', '/assets/boy-helmet.webp'],
  ['create-6', '创作示例 6：抱边牧女孩', '/assets/girl-dog.webp'],
  ['create-7', '创作示例 7：抱婴儿长者', '/assets/grandpa-baby.webp'],
];

function seed(db) {
  const get = (key) => db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  if (!get('content')) {
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('content', JSON.stringify(DEFAULT_CONTENT));
  }
  if (db.prepare('SELECT COUNT(*) c FROM faqs').get().c === 0) {
    const ins = db.prepare('INSERT INTO faqs (question, answer, sort) VALUES (?, ?, ?)');
    DEFAULT_FAQS.forEach((f) => ins.run(f.question, f.answer, f.sort));
  }
  if (db.prepare('SELECT COUNT(*) c FROM reviews').get().c === 0) {
    const ins = db.prepare('INSERT INTO reviews (author, scene, rating, content, sort) VALUES (?, ?, ?, ?, ?)');
    DEFAULT_REVIEWS.forEach((r) => ins.run(r.author, r.scene, r.rating, r.content, r.sort));
  }
  if (db.prepare('SELECT COUNT(*) c FROM image_slots').get().c === 0) {
    const ins = db.prepare('INSERT INTO image_slots (slot, label, file) VALUES (?, ?, ?)');
    IMAGE_SLOTS.forEach(([slot, label, file]) => ins.run(slot, label, file));
  }
  // 管理员账号：优先用环境变量；未设置密码时随机生成并打印一次，绝不把真实密码写进代码或仓库。
  if (!db.prepare('SELECT * FROM admin WHERE id = 1').get()) {
    const username = process.env.ADMIN_USER || 'admin';
    let password = process.env.ADMIN_PASS;
    let generated = false;
    if (!password) {
      password = crypto.randomBytes(9).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
      generated = true;
    }
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('INSERT INTO admin (id, username, password_hash, must_change_password) VALUES (1, ?, ?, 1)').run(username, hash);
    console.log('\n==============================================');
    console.log(`  MIOO 后台账号：${username}`);
    if (generated) {
      console.log(`  临时密码（仅显示一次）：${password}`);
      console.log('  请用它登录后，立即去后台「账号设置」修改密码。');
    } else {
      console.log('  密码已按 ADMIN_PASS 环境变量设置。');
    }
    console.log('  首次登录后请立即修改账号和密码。');
    console.log('==============================================\n');
  }
  return { IMAGE_SLOTS };
}

module.exports = { seed, DEFAULT_CONTENT };
