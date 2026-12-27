// app-v1/cloud-v2 — عنوان الخادم ورمز الدخول. الافتراضي: نفس عنوان الصفحة إن فُتحت من خادم على الإنترنت، وإلا الحاسوب المحلي.
const KEY = 'ai-researcher-server'
const CODE = 'ai-researcher-code'
const LOCAL = ['localhost', '127.0.0.1']
const webHost = typeof location !== 'undefined' && location.protocol.startsWith('http') && !LOCAL.includes(location.hostname)
const DEFAULT = webHost ? location.origin : 'http://127.0.0.1:8080'
export const getApi = () => {
  try { return (localStorage.getItem(KEY) || '').trim().replace(/\/+$/, '') || DEFAULT } catch { return DEFAULT }
}
export const setApi = (value) => {
  try {
    const v = (value || '').trim().replace(/\/+$/, '')
    if (v) localStorage.setItem(KEY, v.startsWith('http') ? v : 'http://' + v)
    else localStorage.removeItem(KEY)
  } catch { /* لا حفظ */ }
}
export const apiUrl = (path) => getApi() + path

// يُرسل رمز الدخول مع كل طلب إلى الخادم، ويسأل عنه مرة واحدة إن رفضه الخادم (401)
if (typeof window !== 'undefined' && !window.__aiFetch) {
  window.__aiFetch = true
  const orig = window.fetch.bind(window)
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : (input && input.url) || ''
    if (!url.startsWith(getApi())) return orig(input, init)
    let code = ''
    try { code = localStorage.getItem(CODE) || '' } catch { /* لا رمز */ }
    const headers = new Headers(init.headers || (typeof input !== 'string' && input.headers) || {})
    if (code) headers.set('X-Access-Code', code)
    const res = await orig(input, { ...init, headers })
    if (res.status === 401) {
      const c = window.prompt('أدخلي رمز الدخول إلى الخادم')
      if (c) { try { localStorage.setItem(CODE, c.trim()) } catch { /* لا حفظ */ } window.location.reload() }
    }
    return res
  }
}
