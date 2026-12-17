/**
 * 展台拍题 · Host half
 *
 * DSH Desktop deliberately allows only microphone capture in its own renderer.
 * To use a document camera without changing DSH itself, this host plugin runs a
 * tiny loopback-only bridge on the teacher's computer. The DSH client opens the
 * bundled camera page in the system browser (Edge or Chrome), where ordinary
 * camera permission applies. The page captures one JPEG and hands it back over
 * loopback; the DSH client then lets the teacher annotate and send it to AI.
 *
 * The bridge serves only this plugin's bundle and holds at most a few
 * short-lived in-memory captures. Nothing is written to disk and nothing leaves
 * this computer through the bridge.
 */
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { platform as osPlatform, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP_ID = 'dsh-zhantai-question'
const VERSION = '1.0.0'
const HOST = '127.0.0.1'
const PORT_CANDIDATES = Array.from({ length: 30 }, (_, index) => 17860 + index)
const CAPTURE_TTL_MS = 15 * 60 * 1000
const MAX_IMAGE_BYTES = 24 * 1024 * 1024
const MAX_JSON_BYTES = 32 * 1024
const CAPTURE_ID_PATTERN = /^[a-f0-9]{24}$/
const CAPTURE_KEY_PATTERN = /^[a-f0-9]{36}$/

function capturePage() {
  return readFileSync(new URL('./capture.html', import.meta.url), 'utf8')
}

function setCommonHeaders(response, extra = {}) {
  response.setHeader('Access-Control-Allow-Origin', '*')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  response.setHeader('Access-Control-Allow-Private-Network', 'true')
  response.setHeader('Access-Control-Max-Age', '600')
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  for (const [name, value] of Object.entries(extra)) response.setHeader(name, value)
}

function sendJson(response, status, value) {
  const body = Buffer.from(JSON.stringify(value), 'utf8')
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': String(body.length),
  })
  response.end(body)
}

function sendEmpty(response, status) {
  response.writeHead(status)
  response.end()
}

async function readBody(request, limit) {
  const chunks = []
  let total = 0
  for await (const chunk of request) {
    total += chunk.length
    if (total > limit) {
      const error = new Error('Request body is too large')
      error.code = 'BODY_TOO_LARGE'
      throw error
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function readJson(request) {
  const raw = await readBody(request, MAX_JSON_BYTES)
  if (raw.length === 0) return {}
  try {
    const parsed = JSON.parse(raw.toString('utf8'))
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed
  } catch {
    const error = new Error('Invalid JSON body')
    error.code = 'BAD_JSON'
    throw error
  }
}

function parseDimension(value) {
  const number = Number.parseInt(String(value ?? ''), 10)
  return Number.isFinite(number) && number > 0 && number <= 50000 ? number : 0
}

function queryKey(url, expected) {
  const key = url.searchParams.get('k') ?? url.searchParams.get('key') ?? ''
  return CAPTURE_KEY_PATTERN.test(key) && key === expected
}

/** Candidate Chromium browsers that support camera access and --app windows. */
function findBrowser() {
  const platform = osPlatform()
  const candidates = []
  if (platform === 'win32') {
    const roots = [
      process.env['ProgramFiles(x86)'],
      process.env.ProgramFiles,
      process.env.LOCALAPPDATA,
    ].filter(Boolean)
    for (const root of roots) {
      candidates.push(`${root}\\Microsoft\\Edge\\Application\\msedge.exe`)
      candidates.push(`${root}\\Google\\Chrome\\Application\\chrome.exe`)
    }
  } else if (platform === 'darwin') {
    candidates.push('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    candidates.push('/Applications/Chromium.app/Contents/MacOS/Chromium')
  }
  return candidates.find(candidate => existsSync(candidate))
}

function spawnDetached(executable, args) {
  return new Promise((resolve) => {
    let settled = false
    let child
    try {
      child = spawn(executable, args, {
        detached: true,
        stdio: 'ignore',
        windowsHide: executable.toLowerCase().endsWith('cmd.exe'),
      })
    } catch (error) {
      resolve({ ok: false, error: error instanceof Error ? error.message : String(error) })
      return
    }
    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (result.ok) {
        try { child.unref() } catch { /* already gone */ }
      }
      resolve(result)
    }
    const timer = setTimeout(() => finish({ ok: true }), 1500)
    child.once('error', error => finish({ ok: false, error: error.code ?? error.message }))
    child.once('spawn', () => finish({ ok: true }))
  })
}

/**
 * Open the capture page in the system browser. DSH Desktop's renderer does not
 * permit video capture, so a Chromium app window is used instead.
 */
async function openCaptureWindow(captureUrl) {
  const platform = osPlatform()
  const browser = process.env.DSH_ZHANTAI_BROWSER || findBrowser()
  if (process.env.DSH_ZHANTAI_NO_LAUNCH === '1') return { ok: true, mode: 'disabled-for-test' }

  const args = []
  // Local verification harness only: these files are absent from the shipped
  // bundle. They let the camera flow run on a machine without a webcam.
  const verificationDir = new URL('./', import.meta.url)
  if (existsSync(new URL('./.verification-fake-camera', verificationDir))) {
    args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream')
    const fakeVideo = new URL('./.verification-question.y4m', verificationDir)
    if (existsSync(fakeVideo)) args.push(`--use-file-for-fake-video-capture=${fileURLToPath(fakeVideo)}`)
    // A running Edge would otherwise absorb this launch and ignore the fake
    // media flags. A throwaway profile keeps verification isolated.
    args.push(`--user-data-dir=${join(tmpdir(), 'dsh-zhantai-verification-profile')}`, '--no-first-run', '--no-default-browser-check')
  }

  if (browser) {
    args.push(`--app=${captureUrl}`, '--window-size=1560,980', '--window-position=170,48')
    return spawnDetached(browser, args)
  }

  if (platform === 'win32') {
    return spawnDetached('cmd.exe', ['/d', '/s', '/c', 'start', '', captureUrl])
  }
  if (platform === 'darwin') {
    return spawnDetached('open', [captureUrl])
  }
  return spawnDetached('xdg-open', [captureUrl])
}

function listenOn(server, port) {
  return new Promise((resolve, reject) => {
    const onError = (error) => {
      server.off('listening', onListening)
      reject(error)
    }
    const onListening = () => {
      server.off('error', onError)
      resolve()
    }
    server.once('error', onError)
    server.once('listening', onListening)
    server.listen(port, HOST)
  })
}

/**
 * Start the loopback bridge. Exported separately from apply() so the local
 * verification harness can exercise the HTTP contract without DSH running.
 */
export async function startBridge() {
  const page = capturePage()
  const records = new Map()
  const pageHeaders = {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
  }
  let baseUrl = ''
  let disposed = false

  const prune = () => {
    const now = Date.now()
    for (const [id, record] of records) {
      if (now - record.createdAt > CAPTURE_TTL_MS) records.delete(id)
    }
  }

  const handler = async (request, response) => {
    setCommonHeaders(response)
    if (request.method === 'OPTIONS') return sendEmpty(response, 204)

    let url
    try {
      url = new URL(request.url ?? '/', baseUrl)
    } catch {
      return sendJson(response, 400, { ok: false, error: 'bad-request' })
    }
    prune()
    const pathname = url.pathname

    try {
      if (request.method === 'GET' && pathname === '/capture') {
        const id = url.searchParams.get('c') ?? ''
        const key = url.searchParams.get('k') ?? ''
        const record = records.get(id)
        if (record === undefined || !CAPTURE_KEY_PATTERN.test(key) || key !== record.key) {
          const body = Buffer.from('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>展台拍题</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0f17;color:#e9efff;font:16px/1.6 Microsoft YaHei,sans-serif"><div style="max-width:480px;padding:32px;text-align:center"><h1 style="font-size:24px">拍照链接已失效</h1><p style="color:#9fb2d1">请关闭本窗口，回到智慧黑板重新点击“展台拍题”。</p></div></body>', 'utf8')
          response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': String(body.length) })
          response.end(body)
          return
        }
        const body = Buffer.from(page, 'utf8')
        response.writeHead(200, { ...pageHeaders, 'Content-Length': String(body.length) })
        response.end(body)
        return
      }

      if (request.method === 'GET' && pathname === '/favicon.ico') return sendEmpty(response, 204)

      if (request.method === 'GET' && pathname === '/api/hello') {
        return sendJson(response, 200, { app: APP_ID, version: VERSION, port: Number(new URL(baseUrl).port) })
      }

      if (request.method === 'POST' && pathname === '/api/launch') {
        const input = await readJson(request)
        const sessionId = typeof input.sessionId === 'string' ? input.sessionId.slice(0, 256) : ''
        const id = randomBytes(12).toString('hex')
        const key = randomBytes(18).toString('hex')
        const record = {
          id,
          key,
          sessionId,
          createdAt: Date.now(),
          capturedAt: 0,
          width: 0,
          height: 0,
          image: null,
          closed: false,
        }
        records.set(id, record)
        const captureUrl = `${baseUrl}/capture?c=${id}&k=${key}`
        const launch = await openCaptureWindow(captureUrl)
        return sendJson(response, 200, {
          ok: true,
          id,
          key,
          baseUrl,
          captureUrl,
          launched: launch.ok,
          launchError: launch.ok ? null : (launch.error ?? 'launch-failed'),
        })
      }

      const sessionMatch = /^\/api\/session\/([a-f0-9]+)$/.exec(pathname)
      if (request.method === 'GET' && sessionMatch !== null) {
        const record = records.get(sessionMatch[1])
        if (record === undefined || !queryKey(url, record.key)) {
          return sendJson(response, 404, { ok: false, error: 'expired' })
        }
        if (record.image !== null) {
          return sendJson(response, 200, {
            status: 'captured',
            width: record.width,
            height: record.height,
            bytes: record.image.length,
            capturedAt: record.capturedAt,
          })
        }
        return sendJson(response, 200, { status: record.closed ? 'closed' : 'waiting' })
      }

      const imageMatch = /^\/api\/image\/([a-f0-9]+)$/.exec(pathname)
      if (request.method === 'GET' && imageMatch !== null) {
        const record = records.get(imageMatch[1])
        if (record === undefined || record.image === null || !queryKey(url, record.key)) {
          return sendJson(response, 404, { ok: false, error: 'not-captured' })
        }
        response.writeHead(200, {
          'Content-Type': 'image/jpeg',
          'Content-Length': String(record.image.length),
          'Content-Disposition': 'inline; filename="zhantai-question.jpg"',
        })
        response.end(record.image)
        return
      }

      const captureMatch = /^\/api\/capture\/([a-f0-9]+)$/.exec(pathname)
      if (request.method === 'POST' && captureMatch !== null) {
        const record = records.get(captureMatch[1])
        if (record === undefined || !queryKey(url, record.key)) {
          return sendJson(response, 404, { ok: false, error: 'expired' })
        }
        const mediaType = String(request.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase()
        if (mediaType !== 'image/jpeg') return sendJson(response, 415, { ok: false, error: 'jpeg-required' })
        let body
        try {
          body = await readBody(request, MAX_IMAGE_BYTES)
        } catch (error) {
          if (error?.code === 'BODY_TOO_LARGE') return sendJson(response, 413, { ok: false, error: 'too-large' })
          throw error
        }
        if (body.length < 4 || body[0] !== 0xff || body[1] !== 0xd8 || body[body.length - 2] !== 0xff || body[body.length - 1] !== 0xd9) {
          return sendJson(response, 400, { ok: false, error: 'not-a-jpeg' })
        }
        record.image = body
        record.width = parseDimension(url.searchParams.get('w'))
        record.height = parseDimension(url.searchParams.get('h'))
        record.capturedAt = Date.now()
        record.closed = false
        return sendJson(response, 200, { ok: true, bytes: body.length })
      }

      const cancelMatch = /^\/api\/cancel\/([a-f0-9]+)$/.exec(pathname)
      if (request.method === 'POST' && cancelMatch !== null) {
        const record = records.get(cancelMatch[1])
        if (record === undefined || !queryKey(url, record.key)) return sendJson(response, 404, { ok: false, error: 'expired' })
        if (record.image === null) record.closed = true
        return sendJson(response, 200, { ok: true })
      }

      return sendJson(response, 404, { ok: false, error: 'not-found' })
    } catch (error) {
      if (error?.code === 'BAD_JSON') return sendJson(response, 400, { ok: false, error: 'bad-json' })
      if (!response.headersSent) return sendJson(response, 500, { ok: false, error: 'internal-error' })
      response.end()
    }
  }

  let server
  let lastError
  for (const port of PORT_CANDIDATES) {
    const candidate = createServer(handler)
    candidate.keepAliveTimeout = 5000
    try {
      await listenOn(candidate, port)
      server = candidate
      baseUrl = `http://${HOST}:${port}`
      break
    } catch (error) {
      lastError = error
      candidate.close()
      if (error?.code !== 'EADDRINUSE') break
    }
  }
  if (server === undefined) {
    throw new Error(`zhantai-question: no free loopback port (${lastError?.code ?? 'unknown'})`)
  }

  const timer = setInterval(prune, 60_000)
  timer.unref?.()

  return {
    port: Number(new URL(baseUrl).port),
    baseUrl,
    close: async () => {
      if (disposed) return
      disposed = true
      clearInterval(timer)
      records.clear()
      await new Promise((resolve) => {
        server.close(() => resolve())
        server.closeAllConnections?.()
        const fallback = setTimeout(resolve, 800)
        fallback.unref?.()
      })
    },
  }
}

export async function apply(ctx) {
  const bridge = await startBridge()
  ctx.effect(() => () => bridge.close(), 'zhantai-question: local camera bridge')
}
