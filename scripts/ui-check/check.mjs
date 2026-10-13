import { chromium } from 'playwright-core'
import crypto from 'node:crypto'
const SECRET = 'dataquest-local-ui-test-secret-0123456789abcdef'
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const now = Math.floor(Date.now() / 1000)
const payload = { sub: '11111111-1111-1111-1111-111111111111', role: 'authenticated', aud: 'authenticated', exp: now + 86400, iat: now, email: 'ui@test.dev' }
const unsigned = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}`
const jwt = `${unsigned}.${crypto.createHmac('sha256', SECRET).update(unsigned).digest('base64url')}`
const user = { id: payload.sub, aud: 'authenticated', role: 'authenticated', email: 'ui@test.dev', app_metadata: {}, user_metadata: { display_name: 'Gabriel Teste' }, created_at: '2026-01-01T00:00:00Z' }
const session = { access_token: jwt, refresh_token: 'x', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, user }

const ROUTES = ['/', '/campanha', '/missoes', '/grimorio', '/simulado', '/fraquezas', '/pratica', '/desafio-diario', '/ofensiva', '/progresso', '/historico', '/loja', '/conquistas', '/inventario', '/perfil', '/first-data-job', '/memoria', '/memoria/portao/sql-join', '/masmorras']
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/opt/pw-browsers/chromium' })
const out = []
for (const [w, h] of [[360, 800], [1366, 768]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript((s) => localStorage.setItem('sb-localhost-auth-token', s), JSON.stringify(session))
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  const routes = [...ROUTES]
  await page.goto('http://localhost:4173/campanha', { waitUntil: 'networkidle' })
  // add a stage and mission discovered from the campaign
  const firstCampaign = await page.$$eval('a[href^="/campanha/"]', (as) => as.map((a) => a.getAttribute('href'))[0])
  if (firstCampaign) {
    routes.push(firstCampaign)
    await page.goto('http://localhost:4173' + firstCampaign, { waitUntil: 'networkidle' })
    const stage = await page.$$eval('a[href^="/fase/"]', (as) => as.map((a) => a.getAttribute('href'))[0])
    if (stage) {
      routes.push(stage)
      await page.goto('http://localhost:4173' + stage, { waitUntil: 'networkidle' })
      const mission = await page.$$eval('a[href^="/missao/"]', (as) => as.map((a) => a.getAttribute('href'))[0])
      if (mission) routes.push(mission)
    }
  }
  for (const r of routes) {
    await page.goto('http://localhost:4173' + r, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h1: document.querySelector('h1')?.textContent?.trim() ?? '', text: document.body.innerText.slice(0, 80) }))
    // On overflow, name the outermost elements that stick out, so the fix is easy to find.
    const wide = m.sw > m.cw ? await page.evaluate(() => [...document.querySelectorAll('body *')]
      .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 1
        && !(el.parentElement && el.parentElement.getBoundingClientRect().right > document.documentElement.clientWidth + 1))
      .slice(0, 5).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 80)} w=${Math.round(el.getBoundingClientRect().width)}`)) : undefined
    out.push({ w, r, overflow: m.sw > m.cw ? `${m.sw}>${m.cw}` : '', h1: m.h1.slice(0, 50), ...(wide ? { wide } : {}) })
    if (r.startsWith('/missao') || r.startsWith('/fase') || r === '/masmorras' || r === '/' ) await page.screenshot({ path: `${process.env.SHOTS ?? '.'}/shot-${w}-${r.replaceAll('/', '_') || 'home'}.png`, fullPage: false })
  }
  // nav reachability
  if (w === 360) {
    await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' })
    const tabs = await page.$$eval('nav[aria-label="Navegação principal"] a, nav[aria-label="Navegação principal"] button', (els) => els.map((e) => e.textContent?.trim()))
    out.push({ w, nav: tabs.join(' | ') })
    for (const label of ['Estudar', 'Mais']) {
      await page.getByRole('button', { name: label }).click()
      await page.waitForTimeout(300)
      const links = await page.$$eval('[role="dialog"] a', (as) => as.map((a) => a.getAttribute('href')))
      out.push({ w, sheet: label, links: links.join(' ') })
      await page.screenshot({ path: `${process.env.SHOTS ?? '.'}/sheet-${label}.png` })
      await page.keyboard.press('Escape'); await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' })
    }
  } else {
    const links = await page.$$eval('aside a', (as) => as.map((a) => a.getAttribute('href')))
    out.push({ w, sidebar: links.join(' ') })
  }
  out.push({ w, errors: [...new Set(errors)].slice(0, 8) })
  await ctx.close()
}
await browser.close()
const bad = out.filter((x) => x.overflow || x.errors?.length)
for (const x of out) console.log(JSON.stringify(x))
if (bad.length) { console.error('FALHOU:', JSON.stringify(bad)); process.exit(1) }
console.log('UI ok: sem rolagem horizontal e sem erros de console.')
