// api/tencent-ip.js (for Vercel Edge Functions)
// Note: Edge Functions are more limited than Serverless Functions.
// If you need full Node.js environment, use a regular Serverless Function.

export const config = {
  runtime: 'edge', // This uses a V8 runtime, similar to browser, but no DOM.
};

export default async function handler(req) {
  const tencentKey = process.env.TENCENT_API_KEY; // 从环境变量获取Key

  const url = `https://apis.map.qq.com/ws/location/v1/ip?key=${tencentKey}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        // 可以在这里设置Referer，例如设置为你的Vercel域名
        // 'Referer': 'https://your-project.vercel.app/'
        // 但通常部署在服务器端，腾讯会根据服务器IP识别，不需要Referer
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`腾讯API错误响应: ${response.status} ${errorText}`);
      return new Response(JSON.stringify({
        status: response.status,
        message: `API request failed: ${errorText}`
      }), { status: response.status, headers: { 'Content-Type': 'application/json' } });
    }

    const data = await response.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        // 如果Obsidian客户端需要CORS头，这里可以设置
        'Access-Control-Allow-Origin': 'app://obsidian.md', // 尝试为Obsidian设置CORS头
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });

  } catch (error) {
    console.error("代理函数内部错误:", error);
    return new Response(JSON.stringify({
      status: 500,
      message: `Internal server error: ${error.message}`
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}