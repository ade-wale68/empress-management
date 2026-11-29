const backend = new URL('https://empress-management-studio.bigcarp16.chatgpt.site/api/agency');
const kinds = new Set(['booking', 'creator', 'referral', 'application', 'testimonial']);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const init = {method:req.method, redirect:'error'};
  if (req.method === 'POST') {
    if (req.headers.origin !== 'https://' + req.headers.host) {
      return res.status(403).json({error:'Invalid origin.'});
    }
    if (!kinds.has(req.body?.kind) || req.body.action !== undefined) {
      return res.status(400).json({error:'Unknown submission.'});
    }
    init.headers = {'Content-Type':'application/json', Origin:backend.origin};
    init.body = JSON.stringify(req.body);
  } else if (req.method !== 'GET') {
    return res.status(405).end();
  }
  try {
    const response = await fetch(backend, init);
    return res.status(response.status).json(await response.json());
  } catch {
    return res.status(502).json({error:'The agency service is temporarily unavailable.'});
  }
}
