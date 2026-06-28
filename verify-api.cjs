const https = require('https');

const API_BASE_URL = 'https://api.dify.ai/v1';
const API_KEY = 'YOUR_DIFY_API_KEY';

console.log('=== Dify API 验证 ===');
console.log('Base URL:', API_BASE_URL);
console.log('API Key: YOUR_DIFY_API_KEY\n');

const data = JSON.stringify({
  inputs: {},
  query: '你好，请用一句话回复',
  response_mode: 'blocking',
  user: 'test-verify',
});

const url = new URL(API_BASE_URL + '/chat-messages');
const options = {
  hostname: url.hostname,
  path: url.pathname,
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + API_KEY,
    'Content-Type': 'application/json',
  },
};

console.log('正在发送请求...\n');

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log('HTTP Status:', res.statusCode);
    console.log('---');
    if (res.statusCode === 200) {
      const result = JSON.parse(body);
      console.log('✅ API 连接成功！');
      console.log('AI 回复:', result.answer);
      console.log('会话ID:', result.conversation_id);
    } else {
      console.log('❌ API 请求失败');
      console.log('响应:', body);
    }
  });
});

req.on('error', (e) => {
  console.log('❌ 网络错误:', e.message);
});

req.write(data);
req.end();
