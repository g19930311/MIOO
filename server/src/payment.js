const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AlipaySdk } = require('alipay-sdk');
const WxPay = require('wechatpay-node-v3');

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`未配置支付参数 ${name}`);
  return value;
}

let alipay;
let wechat;

function getAlipay() {
  if (alipay) return alipay;
  alipay = new AlipaySdk({
    appId: required('ALIPAY_APP_ID'),
    privateKey: required('ALIPAY_PRIVATE_KEY').replace(/\\n/g, '\n'),
    alipayPublicKey: required('ALIPAY_PUBLIC_KEY').replace(/\\n/g, '\n'),
    endpoint: process.env.ALIPAY_ENDPOINT || 'https://openapi.alipay.com',
    keyType: process.env.ALIPAY_KEY_TYPE || 'PKCS8',
  });
  return alipay;
}

function getWechat() {
  if (wechat) return wechat;
  const privateKey = process.env.WECHAT_PRIVATE_KEY
    ? Buffer.from(process.env.WECHAT_PRIVATE_KEY.replace(/\\n/g, '\n'))
    : fs.readFileSync(required('WECHAT_PRIVATE_KEY_PATH'));
  const publicKey = process.env.WECHAT_PUBLIC_KEY
    ? Buffer.from(process.env.WECHAT_PUBLIC_KEY.replace(/\\n/g, '\n'))
    : fs.readFileSync(required('WECHAT_PUBLIC_KEY_PATH'));
  wechat = new WxPay({
    appid: required('WECHAT_APP_ID'),
    mchid: required('WECHAT_MCH_ID'),
    serial_no: required('WECHAT_SERIAL_NO'),
    publicKey,
    privateKey,
    key: required('WECHAT_API_V3_KEY'),
  });
  return wechat;
}

function mockEnabled() {
  // 模拟支付开关：仅本地演示 / 测试用。
  // 生产环境硬拦截：NODE_ENV=production 时即使误开 MOCK_PAYMENT 也直接拒绝。
  if (process.env.NODE_ENV === 'production') return false;
  return process.env.MOCK_PAYMENT === 'true';
}

function newMockToken() {
  return crypto.randomBytes(16).toString('hex');
}

function configured(method) {
  if (method === 'alipay') return Boolean(process.env.ALIPAY_APP_ID && process.env.ALIPAY_PRIVATE_KEY && process.env.ALIPAY_PUBLIC_KEY);
  if (method === 'wechat') return Boolean(process.env.WECHAT_APP_ID && process.env.WECHAT_MCH_ID && process.env.WECHAT_SERIAL_NO && process.env.WECHAT_API_V3_KEY && (process.env.WECHAT_PRIVATE_KEY || process.env.WECHAT_PRIVATE_KEY_PATH) && (process.env.WECHAT_PUBLIC_KEY || process.env.WECHAT_PUBLIC_KEY_PATH));
  return false;
}

function paymentNotifyUrl(method) {
  const base = required('PUBLIC_BASE_URL').replace(/\/$/, '');
  return `${base}/api/payments/${method}/notify`;
}

async function createPayment({ method, outTradeNo, amount, subject, description }) {
  if (!configured(method)) {
    // 未配置真实商户密钥：模拟支付开启时返回模拟凭证，不抛错；
    // 模拟支付关闭时保持原有报错不变。
    if (mockEnabled()) return { mock: true, mockToken: newMockToken(), provider: method };
    throw new Error(`${method === 'alipay' ? '支付宝' : '微信支付'}商户配置未完成`);
  }
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('支付金额无效');

  if (method === 'alipay') {
    const sdk = getAlipay();
    const url = sdk.pageExecute('alipay.trade.page.pay', 'GET', {
      bizContent: {
        out_trade_no: outTradeNo,
        product_code: 'FAST_INSTANT_TRADE_PAY',
        subject: subject.slice(0, 256),
        body: description.slice(0, 256),
        total_amount: (amount / 100).toFixed(2),
      },
      notifyUrl: paymentNotifyUrl('alipay'),
      returnUrl: process.env.PAYMENT_RETURN_URL || `${process.env.PUBLIC_BASE_URL}/#/payment-result`,
    });
    return { provider: 'alipay', checkoutUrl: url };
  }

  const sdk = getWechat();
  const result = await sdk.transactions_native({
    appid: process.env.WECHAT_APP_ID,
    mchid: process.env.WECHAT_MCH_ID,
    description: description.slice(0, 127),
    out_trade_no: outTradeNo,
    notify_url: paymentNotifyUrl('wechat'),
    amount: { total: amount, currency: 'CNY' },
  });
  const body = result?.body || result?.data || result;
  if (!body?.code_url) throw new Error('微信支付未返回二维码链接');
  return { provider: 'wechat', codeUrl: body.code_url };
}

function verifyAlipayNotify(payload) {
  if (!payload || !configured('alipay')) return false;
  return getAlipay().checkNotifySign(payload);
}

async function verifyWechatNotify({ headers, rawBody }) {
  if (!configured('wechat')) return false;
  return getWechat().verifySign({
    timestamp: headers['wechatpay-timestamp'],
    nonce: headers['wechatpay-nonce'],
    body: rawBody,
    serial: headers['wechatpay-serial'],
    signature: headers['wechatpay-signature'],
    apiSecret: process.env.WECHAT_API_V3_KEY,
  });
}

function decryptWechatResource(resource) {
  return getWechat().decipher_gcm(resource.ciphertext, resource.associated_data, resource.nonce, process.env.WECHAT_API_V3_KEY);
}

module.exports = { configured, createPayment, verifyAlipayNotify, verifyWechatNotify, decryptWechatResource, mockEnabled, newMockToken };
