import http from 'node:http'
const USER = { id: '11111111-1111-1111-1111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'ui@test.dev', app_metadata: {}, user_metadata: { display_name: 'Gabriel Teste' }, created_at: '2026-01-01T00:00:00Z' }
http.createServer((req, res) => {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' }
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end() }
  if (req.url.startsWith('/auth/v1')) { res.writeHead(200, { ...cors, 'content-type': 'application/json' }); return res.end(JSON.stringify(req.url.startsWith('/auth/v1/user') ? USER : {})) }
  if (!req.url.startsWith('/rest/v1')) { res.writeHead(404, cors); return res.end() }
  const headers = { ...req.headers }; delete headers.host
  const up = http.request({ host: '127.0.0.1', port: 3000, path: req.url.slice(8) || '/', method: req.method, headers }, (r) => { res.writeHead(r.statusCode, { ...r.headers, ...cors }); r.pipe(res) })
  up.on('error', (e) => { res.writeHead(502, cors); res.end(String(e)) })
  req.pipe(up)
}).listen(54321)
