export default async function handler(req, res) {
  const path = req.url.replace(/^\/api\/proxy/, '') || '/';
  const target = `https://api.anthropic.com${path}`;
  
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (!['host', 'connection', 'content-length'].includes(k.toLowerCase())) {
      headers[k] = v;
    }
  }
  
  const fetchOpts = { method: req.method, headers };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    fetchOpts.body = Buffer.concat(chunks);
  }
  
  const upstream = await fetch(target, fetchOpts);
  const body = await upstream.arrayBuffer();
  
  res.status(upstream.status);
  upstream.headers.forEach((v, k) => {
    if (!['transfer-encoding', 'connection'].includes(k.toLowerCase())) res.setHeader(k, v);
  });
  res.send(Buffer.from(body));
}
