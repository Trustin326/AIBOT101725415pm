
/* Tha Doll House — GitHub-only Live Demos (WebLLM fallback)
 * ------------------------------------------------------------------
 * - Runs a small LLM fully in the browser via WebLLM (no API keys).
 * - If window.DOLLHOUSE_DEMO_ENDPOINT is set, uses your server instead.
 * - Enforces 3 free runs per bot via localStorage.
 * - API-compatible with previous initDemo(...) usage.
 *
 * Required in <head>:
 *   <script src="https://unpkg.com/@mlc-ai/web-llm/dist/web-llm.min.js"></script>
 * Then include this file after your HTML or at end of body:
 *   <script src="main.js"></script>
 */

function $(s,ctx=document){return ctx.querySelector(s)}
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
async function typeInto(el, text, speed=10){ el.textContent=''; for(const ch of text){ el.textContent+=ch; await sleep(speed); } }

/** 3-run limiter **/
function k(slug){ return `dollhouse_runs_${slug}` }
function getRuns(slug){ return parseInt(localStorage.getItem(k(slug))||"0",10) }
function incRuns(slug){ const n=getRuns(slug)+1; localStorage.setItem(k(slug), String(n)); return n; }

/** WebLLM engine (loads once) **/
let webllmEngine = null;
let webllmInit = null;
async function ensureWebLLM() {
  if (webllmEngine) return webllmEngine;
  if (!webllmInit) {
    const model = "Qwen2-0.5B-Instruct-q4f16_1-MLC"; // tiny, loads reasonably fast
    webllmInit = window.mlcChat?.CreateMLCEngine({ model }, {
      initProgressCallback: (p)=>console.log("WebLLM loading:", p)
    });
  }
  webllmEngine = await webllmInit;
  return webllmEngine;
}

/** Live call that prefers server endpoint if configured; else WebLLM **/
async function liveCall({slug, prompt}){
  if (window.DOLLHOUSE_DEMO_ENDPOINT) {
    const res = await fetch(window.DOLLHOUSE_DEMO_ENDPOINT, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({bot: slug, prompt})
    });
    if(!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const data = await res.json();
    return data.output || JSON.stringify(data);
  }
  // GitHub-only mode
  const engine = await ensureWebLLM();
  const reply = await engine.chat.completions.create({
    messages: [{ role:"user", content: prompt }],
    temperature: 0.7, max_tokens: 300
  });
  return reply?.choices?.[0]?.message?.content || "No output";
}

/** Drop-in initializer (matches your existing markup expectations) **/
function initDemo(rootId, cfg){
  const root = document.getElementById(rootId); if(!root) return;
  const chatBtn = root.querySelector('.tab-chat');
  const featBtn = root.querySelector('.tab-feature');
  const chatInput = root.querySelector('textarea.chat');
  const promptBox = root.querySelector('textarea.prompt');
  const out = root.querySelector('.output');
  const sel = root.querySelector('select.sample');
  const copyBtn = root.querySelector('.copy');
  const exampleBtns = root.querySelectorAll('.ex');
  const notice = root.querySelector('.notice');

  // default state
  (async ()=>{ await typeInto(out, cfg.welcome || "Hi! Choose Chat or Feature Mode then press Run.", 4); })();
  promptBox && (promptBox.value = cfg.example || "");
  root.dataset.mode = 'chat';

  chatBtn && chatBtn.addEventListener('click', ()=>{
    root.dataset.mode='chat';
    promptBox && (promptBox.value = cfg.example || "");
  });
  featBtn && featBtn.addEventListener('click', ()=>{
    root.dataset.mode='feature';
    const k = sel?.value;
    if (promptBox && cfg.prompts) promptBox.value = cfg.prompts[k] || "";
  });
  sel && sel.addEventListener('change', ()=>{
    const k = sel.value;
    if (promptBox && cfg.prompts) promptBox.value = cfg.prompts[k] || "";
  });
  copyBtn && copyBtn.addEventListener('click', ()=>{
    navigator.clipboard.writeText(promptBox?.value || "");
    copyBtn.textContent="Copied!"; setTimeout(()=>copyBtn.textContent="Copy Sample",900);
  });
  exampleBtns.forEach(b=> b.addEventListener('click', ()=>{ chatInput && (chatInput.value = b.dataset.fill || ""); }));

  root.querySelector('.run')?.addEventListener('click', async ()=>{
    const used = getRuns(cfg.slug);
    if(used >= 3){ if(notice) notice.style.display='block'; out.textContent = "Upgrade to unlock unlimited use."; return; }
    const mode = root.dataset.mode || 'chat';
    const msg = mode==='feature' ? (cfg.samples?.[sel?.value] || "") : (chatInput?.value?.trim() || promptBox?.value || "");
    await typeInto(out, "Typing…", 6);
    try{
      const reply = await liveCall({slug: cfg.slug, prompt: msg});
      await typeInto(out, reply, 6);
      if(incRuns(cfg.slug) >= 3){ if(notice) notice.style.display='block'; }
    }catch(e){
      out.textContent = String(e);
    }
  });
}

// Expose initDemo globally (same name you already use)
window.initDemo = initDemo;
