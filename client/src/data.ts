// 默认数据：价格、尺寸、场景、作品墙与创作示例。
// 后端 /api/content 会返回可编辑的版本，前端优先用后端数据，这里是离线兜底。
export const SIZES = [
  { id: '7.6cm', label: '7.6 cm', desc: '手掌大小，适合摆桌', price: 569 },
  { id: '10cm', label: '10 cm', desc: '存在感拉满，适合送礼', price: 835 },
  { id: 'keychain', label: '钥匙扣', desc: '约 5 cm，随身带着走', price: 279 },
] as const;

export type SizeId = (typeof SIZES)[number]['id'];

export const GIFT_BUNDLES = [
  { id: 'keychain-1', name: '钥匙扣礼盒 ×1', price: 319 },
  { id: 's-1', name: '7.6 cm 玩偶 ×1', price: 569 },
  { id: 's-2', name: '7.6 cm 玩偶 ×2', price: 1039 },
  { id: 'm-1', name: '10 cm 玩偶 ×1', price: 835 },
  { id: 'm-2', name: '10 cm 玩偶 ×2', price: 1549 },
  { id: 'family-3', name: '家庭套装 7.6 cm ×3', price: 1649 },
];

export const PROMO_CODE = 'GIFT20';
export const PROMO_DISCOUNT = 0.2;

export const SCENES = [
  { id: 'baby', name: '宝宝', img: '/assets/baby-avocado.webp', note: '满月 / 百日 / 周岁' },
  { id: 'couple', name: '情侣', img: '/assets/couple-lock.jpg', note: '纪念日 / 表白' },
  { id: 'family', name: '家庭', img: '/assets/family-table.jpg', note: '全家福 / 团圆' },
  { id: 'fashion', name: '时尚', img: '/assets/girl-beret.webp', note: '穿搭 / 街头' },
  { id: 'parent', name: '父母', img: '/assets/grandma-dog.webp', note: '母亲节 / 父亲节' },
  { id: 'dad', name: '爸爸', img: '/assets/dad-beard.webp', note: '硬汉柔情' },
  { id: 'wedding', name: '婚礼', img: '/assets/bride-solo.webp', note: '婚礼 / 求婚' },
  { id: 'pet', name: '宠物', img: '/assets/dog-sweater.png', note: '毛孩子专属' },
];

// 每周最佳作品墙：16 件，分类用于筛选。署名均为「创作者」，非已验证买家。
export const BEST_WORKS = [
  { img: '/assets/hero-wedding.jpg', title: '婚礼双人', cat: '婚礼', by: '创作者 · 阿洁' },
  { img: '/assets/couple-lock.jpg', title: '心锁与金钥匙', cat: '情侣', by: '创作者 · 小北' },
  { img: '/assets/bride-solo.webp', title: '捧花新娘', cat: '婚礼', by: '创作者 · 兜兜' },
  { img: '/assets/family-table.jpg', title: '一家四口', cat: '家庭', by: '创作者 · 林林' },
  { img: '/assets/baby-avocado.webp', title: '牛油果宝宝', cat: '宝宝', by: '创作者 · 糖糖' },
  { img: '/assets/boy-helmet.webp', title: '头盔小勇士', cat: '宝宝', by: '创作者 · 豆豆' },
  { img: '/assets/boy-crab.webp', title: '抱螃蟹的男孩', cat: '宝宝', by: '创作者 · 阿泽' },
  { img: '/assets/grandpa-baby.webp', title: '爷爷与宝宝', cat: '长辈', by: '创作者 · 老周' },
  { img: '/assets/dad-beard.webp', title: '胡须爸爸', cat: '长辈', by: '创作者 · 大川' },
  { img: '/assets/dad-raccoon.webp', title: '浣熊帽爸爸', cat: '长辈', by: '创作者 · 阿狸' },
  { img: '/assets/grandma-dog.webp', title: '奶奶与腊肠犬', cat: '宠物', by: '创作者 · 奶奶' },
  { img: '/assets/grandpa-dog.webp', title: '爷爷与腊肠犬', cat: '宠物', by: '创作者 · 爷爷' },
  { img: '/assets/dog-sweater.png', title: '毛衣小狗', cat: '宠物', by: '创作者 · 旺财' },
  { img: '/assets/girl-dog.webp', title: '女孩与边牧', cat: '宠物', by: '创作者 · 麦麦' },
  { img: '/assets/girl-guitar.jpg', title: '抱贝斯的女孩', cat: '时尚', by: '创作者 · 贝贝' },
  { img: '/assets/man-cat.webp', title: '肩扛猫咪', cat: '时尚', by: '创作者 · 酷盖' },
];

// 创作页示例：6 张时尚示例，点选后进入预览工作室。
export const CREATE_SAMPLES = [
  { img: '/assets/man-tattoo.webp', name: '纹身酷盖', desc: '白 T 恤、牛仔裤、花臂' },
  { img: '/assets/girl-beret.webp', name: '贝雷帽女孩', desc: '格纹毛衣、阔腿裤' },
  { img: '/assets/man-suit.webp', name: '西装先生', desc: '黑西装、棕领带' },
  { img: '/assets/man-puffer.webp', name: '羽绒服少年', desc: '迷彩帽、黄卫衣' },
  { img: '/assets/woman-cats.webp', name: '猫咪收藏家', desc: '格纹西装、两只猫' },
  { img: '/assets/girl-dog.webp', name: '边牧女孩', desc: '黑衣、橙挑染、花臂' },
];

export const SHOWCASE = [
  { img: '/assets/unboxing-dog.png', title: '照片变玩偶', desc: '左手是真狗照片，右手是同款玩偶' },
  { img: '/assets/size-trio.jpg', title: '同一造型，三个尺寸', desc: '大中小三只 + 钥匙扣版，一次看清' },
  { img: '/assets/family-table.jpg', title: '全家福实拍', desc: '一家四口，整整齐齐摆上桌' },
  { img: '/assets/girl-guitar.jpg', title: '实拍场景', desc: '抱贝斯的女孩，木桌背景' },
];

export const fmt = (n: number) => `¥${n.toLocaleString('zh-CN')}`;
