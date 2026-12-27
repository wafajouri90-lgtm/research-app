// cloud-v2 — يجهّز «الباحث الآلي» للعمل على الإنترنت (Hugging Face Spaces، مجاني) كي يعمل على أندرويد وآيفون وويندوز دون الحاسوب.
// ما يفعله: (1) يحدّث frontend/src/api.js ليعمل مع الخادم السحابي ورمز الدخول، (2) يبني الواجهة،
// (3) ينشئ مجلداً جديداً Research-AI-Cloud بجانب المشروع فيه نسخة نظيفة من الخادم: بلا مفاتيح ولا .env ولا kaggle.json ولا نسخ احتياطية ولا بحوثك.
// المفاتيح في النسخة السحابية تُقرأ من «أسرار» الخدمة (Secrets). لا يطبع هذا الملف أي مفتاح، ولا يغيّر شيئاً في backend الأصلي.
// التشغيل من جذر Research-AI-Project (بعد install-app-v1):   node install-cloud-v2.mjs      |  للتراجع: --undo
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
const API = "frontend/src/api.js", BAK = ".bak-cloud2";
const KIT = path.resolve("..", "Research-AI-Cloud");
const API_JS = "// app-v1/cloud-v2 — عنوان الخادم ورمز الدخول. الافتراضي: نفس عنوان الصفحة إن فُتحت من خادم على الإنترنت، وإلا الحاسوب المحلي.\nconst KEY = 'ai-researcher-server'\nconst CODE = 'ai-researcher-code'\nconst LOCAL = ['localhost', '127.0.0.1']\nconst webHost = typeof location !== 'undefined' && location.protocol.startsWith('http') && !LOCAL.includes(location.hostname)\nconst DEFAULT = webHost ? location.origin : 'http://127.0.0.1:8080'\nexport const getApi = () => {\n  try { return (localStorage.getItem(KEY) || '').trim().replace(/\\/+$/, '') || DEFAULT } catch { return DEFAULT }\n}\nexport const setApi = (value) => {\n  try {\n    const v = (value || '').trim().replace(/\\/+$/, '')\n    if (v) localStorage.setItem(KEY, v.startsWith('http') ? v : 'http://' + v)\n    else localStorage.removeItem(KEY)\n  } catch { /* لا حفظ */ }\n}\nexport const apiUrl = (path) => getApi() + path\n\n// يُرسل رمز الدخول مع كل طلب إلى الخادم، ويسأل عنه مرة واحدة إن رفضه الخادم (401)\nif (typeof window !== 'undefined' && !window.__aiFetch) {\n  window.__aiFetch = true\n  const orig = window.fetch.bind(window)\n  window.fetch = async (input, init = {}) => {\n    const url = typeof input === 'string' ? input : (input && input.url) || ''\n    if (!url.startsWith(getApi())) return orig(input, init)\n    let code = ''\n    try { code = localStorage.getItem(CODE) || '' } catch { /* لا رمز */ }\n    const headers = new Headers(init.headers || (typeof input !== 'string' && input.headers) || {})\n    if (code) headers.set('X-Access-Code', code)\n    const res = await orig(input, { ...init, headers })\n    if (res.status === 401) {\n      const c = window.prompt('أدخلي رمز الدخول إلى الخادم')\n      if (c) { try { localStorage.setItem(CODE, c.trim()) } catch { /* لا حفظ */ } window.location.reload() }\n    }\n    return res\n  }\n}\n";
const DOCKERFILE = "FROM python:3.11-slim\nRUN apt-get update && apt-get install -y --no-install-recommends libxml2 libxslt1.1 && rm -rf /var/lib/apt/lists/*\nRUN useradd -m -u 1000 user\nUSER user\nENV PATH=\"/home/user/.local/bin:$PATH\" MPLBACKEND=Agg\nWORKDIR /home/user/app\nCOPY --chown=user requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY --chown=user . .\nEXPOSE 7860\nCMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"7860\"]\n";
const REQS = "fastapi\nuvicorn\npython-multipart\nrequests\npydantic\npandas\nnumpy\nscipy\nstatsmodels\nmatplotlib\npython-docx\ndocxcompose\ndocxtpl\nhtmldocx\nlxml\nopenpyxl\nsemopy\nkaggle\nucimlrepo\n";
const README = "---\ntitle: Research AI\nemoji: 🔬\ncolorFrom: blue\ncolorTo: indigo\nsdk: docker\napp_port: 7860\npinned: false\n---\n\nالباحث الآلي — الخادم والواجهة.\n";
const TAIL = "\n# ── cloud-v2: حماية برمز دخول + تقديم الواجهة من نفس الخادم ──\nimport hmac as _hmac\n_ACCESS = os.environ.get(\"ACCESS_CODE\", \"\")\n_OPEN = (\"/assets/\", \"/favicon.svg\", \"/icons.svg\", \"/index.html\")\n\n\n@app.middleware(\"http\")\nasync def _access_guard(request: Request, call_next):\n    path = request.url.path\n    if _ACCESS and path != \"/\" and not path.startswith(_OPEN) and request.method != \"OPTIONS\":\n        sent = request.headers.get(\"x-access-code\", \"\")\n        if not _hmac.compare_digest(sent.encode(\"utf-8\"), _ACCESS.encode(\"utf-8\")):\n            return JSONResponse({\"detail\": \"رمز الدخول مطلوب\"}, status_code=401, headers={\"Access-Control-Allow-Origin\": \"*\"})\n    return await call_next(request)\n\n\nif os.path.isdir(\"static\"):\n    app.mount(\"/\", StaticFiles(directory=\"static\", html=True), name=\"static\")\n";
const GITATTR = "*.csv filter=lfs diff=lfs merge=lfs -text\n";
const DOCKERIGNORE = ".git\n__pycache__\n*.pyc\ntemp_survey_data\n";
if (process.argv.includes("--undo")) {
  if (fs.existsSync(API + BAK)) { fs.copyFileSync(API + BAK, API); fs.unlinkSync(API + BAK); console.log("تم التراجع:", API); }
  console.log("المجلد", KIT, "لم يُحذف (احذفيه يدوياً إن أردتِ).");
  process.exit(0);
}
for (const f of [API, "backend/main.py", "backend/utils/llm.py", "frontend/package.json"]) if (!fs.existsSync(f)) { console.error("✗ لم أجد", f, "— شغّلي من جذر Research-AI-Project بعد install-app-v1.mjs"); process.exit(1); }
if (!fs.readFileSync(API, "utf8").includes("app-v1")) { console.error("✗ ثبّتي install-app-v1.mjs أولاً."); process.exit(1); }
const norm = (s) => s.replace(/\r\n/g, "\n");
const readNorm = (f) => norm(fs.readFileSync(f, "utf8"));
const KEYLINE = /^([ \t]*)(GROQ_API_KEY|OPENROUTER_API_KEY|GEMINI_API_KEY)[ \t]*=[ \t]*(["'])[^"'\n]*\3.*$/gm;
const LEAK = /(KEY|TOKEN|SECRET|PASSWORD|PASSWD)[A-Za-z_]*[ \t]*=[ \t]*["'][^"'\n]{12,}["']|gsk_[A-Za-z0-9]{10,}|sk-or-v1-[A-Za-z0-9]{10,}|AIza[A-Za-z0-9_-]{10,}|AQ\.Ab[A-Za-z0-9_-]{10,}/;
const sanitize = (text) => text.replace(KEYLINE, (_m, ind, name) => `${ind}${name} = os.environ.get("${name}", "")`);

// 1) الواجهة
fs.copyFileSync(API, API + BAK); fs.writeFileSync(API, API_JS, "utf8"); console.log("• حُدّث:", API);
console.log("• أبني الواجهة…");
execSync("npm run build", { cwd: "frontend", stdio: "inherit" });
if (!fs.existsSync("frontend/dist/index.html")) { console.error("✗ فشل بناء الواجهة."); process.exit(1); }

// 2) مجلد الخدمة السحابية
const out = new Map(); // مسار نسبي ← محتوى نصي
const MODULES = ["main", "chart_library", "data_hub", "data_sources", "econometrics", "io_catalog", "io_measures", "io_study", "research_engine", "survey_data", "survey_lab", "survey_report", "survey_sources", "survey_stats", "template_engine", "variable_bank"];
for (const m of MODULES) {
  const f = `backend/${m}.py`; if (!fs.existsSync(f)) { console.error("✗ لم أجد", f); process.exit(1); }
  out.set(`${m}.py`, sanitize(readNorm(f)));
}
out.set("routers/__init__.py", ""); out.set("utils/__init__.py", "");
out.set("routers/translate.py", sanitize(readNorm("backend/routers/translate.py")));
let llm = sanitize(readNorm("backend/utils/llm.py")); if (!/^\s*import os\b/m.test(llm)) llm = "import os\n" + llm; out.set("utils/llm.py", llm);
// تعديل main.py للخدمة السحابية
let main = out.get("main.py");
const root = '@app.get("/")\ndef read_root():\n    return {"message": "Backend is running successfully!"}';
if (main.split(root).length !== 2) { console.error("✗ لم أجد مسار «/» في main.py بالشكل المتوقع. لم يُنشأ شيء."); process.exit(1); }
main = main.replace(root, () => '@app.get("/")\ndef read_root(request: Request):\n    if "text/html" in request.headers.get("accept", "") and os.path.exists("static/index.html"):\n        return FileResponse("static/index.html")\n    return {"message": "Backend is running successfully!"}');
if (!main.startsWith("import os\n")) { console.error("✗ main.py لا يبدأ بـ import os."); process.exit(1); }
main = main.replace("import os\n", () => "import os\nfrom fastapi import Request\nfrom fastapi.responses import FileResponse, JSONResponse\nfrom fastapi.staticfiles import StaticFiles\n");
out.set("main.py", main.replace(/\s*$/, "\n") + TAIL);
out.set("Dockerfile", DOCKERFILE); out.set("requirements.txt", REQS); out.set("README.md", README); out.set(".gitattributes", GITATTR); out.set(".dockerignore", DOCKERIGNORE);
// فحص أمان: لا مفتاح في أي ملف سيُرفع
for (const [name, text] of out) if (name.endsWith(".py") && LEAK.test(text)) { console.error(`✗ وُجد ما يشبه مفتاحاً داخل ${name}. أوقفتُ العملية ولم أنشئ شيئاً. (لم أطبع القيمة.)`); process.exit(1); }
for (const [name, text] of out) { const f = path.join(KIT, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text, "utf8"); }
// البيانات (ملفات csv فقط، دون مجلد custom ودون ملفاتك الخاصة)
const copy = (from, to) => { fs.mkdirSync(path.dirname(path.join(KIT, to)), { recursive: true }); fs.copyFileSync(from, path.join(KIT, to)); };
for (const f of fs.existsSync("backend/bank") ? fs.readdirSync("backend/bank") : []) if (f.endsWith(".csv") && f !== "local_files.csv") copy(`backend/bank/${f}`, `bank/${f}`);
for (const f of fs.existsSync("backend/data") ? fs.readdirSync("backend/data") : []) if (f.endsWith(".csv")) copy(`backend/data/${f}`, `data/${f}`);
if (fs.existsSync("backend/data/firms")) for (const f of fs.readdirSync("backend/data/firms")) if (f.startsWith("TEMPLATE")) copy(`backend/data/firms/${f}`, `data/firms/${f}`);
fs.cpSync("frontend/dist", path.join(KIT, "static"), { recursive: true });
console.log("\n✔ جاهز:", KIT);
console.log("الخطوة التالية: اتبعي خطوات النشر على Hugging Face (سأرسلها لك).");
