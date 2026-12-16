/* ============================================================
   GIFT PICK 동작 — 화면이 어떻게 움직이는지 (상품 내용은 products.js)
   큰 덩어리: ① 도우미 ② 카드 목록(sync) ③ 선물 포장 교체 ④ 카드뉴스 상세
             ⑤ 체험 모드(demo) ⑥ Gemini ⑦ 채팅(send) ⑧ 시작
   ============================================================ */
(() => {
"use strict";
const { CATS, PRODUCTS } = window.GP_DATA;
const MODEL = "gemini-3.5-flash-lite";
const FIRST_N = 6;                       // 카테고리를 켰을 때 처음 보여 줄 개수 (나머지는 '다른 거 보기'용)

/* ---------- ① 도우미 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const won = n => n.toLocaleString("ko-KR") + "원";
const wait = ms => new Promise(r => setTimeout(r, ms));
const byId = new Map(PRODUCTS.map(p => [p.id, p]));
const S = { shown: [], focus: null, budget: null, history: [], busy: false, seen: new Set() };

// 키는 key.local.js(window.GP_KEY) 또는 설정 창에서 넣은 값. 화면·콘솔에 절대 출력하지 않음.
const store = {
  get() { try { return localStorage.getItem("gp_key") || window.GP_KEY || ""; } catch { return this.v || window.GP_KEY || ""; } },
  set(v) { this.v = v; try { v ? localStorage.setItem("gp_key", v) : localStorage.removeItem("gp_key"); } catch {} }
};

/* ---------- ② 카드 목록 ---------- */
const cards = new Map();                 // 상품 id → 카드 DOM
let placeholders = [];

function shell() {
  const c = el("article", "card is-wrapped");
  c.innerHTML =
    '<button class="open" type="button"><span class="pic"><img alt="" decoding="async"><span class="tag"></span>' +
    '<span class="wrap"><i class="paper"></i><i class="rb h"></i><i class="rb v"></i><i class="bow"><i></i></i></span></span>' +
    '<span class="meta"></span></button>' +
    '<div class="acts"><button class="alt" type="button">다른 거 보기</button></div>' +
    '<button class="x" type="button">×</button>';
  $(".open", c).onclick = () => openViewer(+c.dataset.id);
  $(".alt", c).onclick = () => swapOne(+c.dataset.id);
  $(".x", c).onclick = () => removeOne(+c.dataset.id);
  return c;
}
function fill(c, p) {
  c.dataset.id = p.id;
  const img = $("img", c);
  img.src = p.img; img.alt = p.name; img.style.objectPosition = p.pos || "";
  $(".tag", c).textContent = p.cat;
  const m = $(".meta", c); m.replaceChildren();
  const nm = el("span", null, p.name); nm.style.cssText = "display:block;font-size:15px;font-weight:600;line-height:1.35";
  const pr = el("span", "price", won(p.price)); pr.style.display = "block";
  pr.append(el("em", null, "예시 상품"));
  m.append(nm, pr);
  $(".x", c).ariaLabel = p.name + " 빼기";
  $(".alt", c).ariaLabel = p.name + " 말고 다른 상품 보기";
}
function ready(c) {                      // 사진이 준비된 뒤에 포장을 풀어야 깜빡이지 않음
  const img = $("img", c);
  return Promise.race([img.decode ? img.decode().catch(() => {}) : Promise.resolve(), wait(1500)]);
}
async function reveal(list) {
  await Promise.all(list.map(ready));
  void document.body.offsetWidth;
  list.forEach((c, i) => { c.style.setProperty("--d", i * 90 + "ms"); c.classList.remove("is-wrapped", "waiting"); });
}
function showPlaceholders(n) {           // 첫 요청 중: 포장된 빈 카드가 차분히 자리를 채움
  clearPlaceholders();
  const grid = $("#grid"); $("#empty")?.remove();
  for (let i = 0; i < n; i++) {
    const c = shell(); c.classList.add("waiting");
    c.style.setProperty("--d", "0ms");
    const m = $(".meta", c); m.append(el("i", "bar"), el("i", "bar s"));
    $(".acts", c).hidden = true;
    grid.append(c); placeholders.push(c);
  }
}
function clearPlaceholders() { placeholders.forEach(c => c.remove()); placeholders = []; }

function sync() {
  const grid = $("#grid");
  clearPlaceholders();
  for (const [id, c] of cards) {         // 빠진 카드는 부드럽게 사라짐
    if (!S.shown.includes(id)) { c.classList.add("leaving"); setTimeout(() => c.remove(), 300); cards.delete(id); }
  }
  const fresh = [];
  for (const id of S.shown) {
    if (cards.has(id)) continue;
    const c = shell(); fill(c, byId.get(id)); cards.set(id, c); fresh.push(c);
  }
  const ok = n => n && n.classList.contains("card") && !n.classList.contains("leaving") ? n : null;
  const next = n => { while (n && !ok(n)) n = n.nextElementSibling; return n; };
  let cur = next(grid.firstElementChild);
  for (const id of S.shown) {            // 바뀐 자리만 옮김
    const c = cards.get(id);
    if (c === cur) cur = next(cur.nextElementSibling); else grid.insertBefore(c, cur);
  }
  const emp = $("#empty");
  if (!S.shown.length && !emp) {
    const e = el("div", "empty"); e.id = "empty";
    e.append(el("b", null, "보여 줄 상품이 없어요"), "위 카테고리를 누르거나 오른쪽 채팅으로 말해 주세요.");
    grid.append(e);
  } else if (S.shown.length && emp) emp.remove();
  reveal(fresh);
  renderTabs(); markFocus();
  if (!$("#viewer").hidden && !S.shown.includes(V.id)) closeViewer();
}
function markFocus() { cards.forEach((c, id) => c.classList.toggle("focus", id === S.focus)); }

function renderTabs() {
  const tabs = $("#tabs"); tabs.replaceChildren();
  CATS.forEach(cat => {
    const on = S.shown.some(id => byId.get(id).cat === cat.name);
    const b = el("button", "tab" + (on ? " on" : ""));
    b.type = "button"; b.setAttribute("aria-pressed", on);
    b.append(el("span", "mk", on ? "✓" : "+"), cat.name);
    b.onclick = () => {
      if (on) S.shown = S.shown.filter(id => byId.get(id).cat !== cat.name);
      else S.shown = [...S.shown, ...catDefault(cat.name)];
      sync();
    };
    tabs.append(b);
  });
}
const withinBudget = p => S.budget == null || p.price <= S.budget;
function catDefault(name) {
  const all = PRODUCTS.filter(p => p.cat === name);
  const ok = all.filter(withinBudget);
  return (ok.length ? ok : all.slice().sort((a, b) => a.price - b.price)).slice(0, FIRST_N).map(p => p.id).filter(id => !S.shown.includes(id));
}

/* ---------- ③ 하나만 바꾸기 / 빼기 (선물 포장이 다시 감겼다가 풀림) ---------- */
function pickAlt(p) {
  const base = PRODUCTS.filter(q => q.id !== p.id && !S.shown.includes(q.id));
  let pool = base.filter(q => q.cat === p.cat && withinBudget(q));          // 같은 카테고리 + 같은 예산
  if (!pool.length) pool = base.filter(q => q.cat === p.cat);
  if (!pool.length) pool = base.filter(q => Math.abs(q.price - p.price) <= p.price * .35 && withinBudget(q));
  pool.sort((a, b) => (S.seen.has(a.id) - S.seen.has(b.id)) || (Math.abs(a.price - p.price) - Math.abs(b.price - p.price)));
  return pool[0] || null;
}
async function swapOne(id) {
  const p = byId.get(id), idx = S.shown.indexOf(id);
  if (!p || idx < 0) return null;
  const c = cards.get(id);
  if (c && c.dataset.busy) return null;
  const alt = pickAlt(p);
  S.focus = id; markFocus();
  if (!alt) { say("ai", `‘${p.name}’와 같은 조건으로 바꿀 만한 다른 상품이 더는 없어요.`); return null; }
  S.seen.add(p.id);
  S.shown[idx] = alt.id; S.focus = alt.id;
  const viewing = !$("#viewer").hidden && V.id === id;
  if (c) {
    c.dataset.busy = "1";
    cards.delete(id); cards.set(alt.id, c);
    c.style.setProperty("--d", "0ms"); c.classList.add("is-wrapped", "waiting");
    await wait(900);                     // 포장이 다시 덮임
    fill(c, alt); await ready(c);
    c.style.setProperty("--d", "60ms"); c.classList.remove("is-wrapped", "waiting");
    delete c.dataset.busy;
  }
  renderTabs(); markFocus();
  if (viewing) renderViewer(alt.id, 0);
  return alt;
}
function removeOne(id) {
  S.shown = S.shown.filter(i => i !== id);
  if (S.focus === id) S.focus = null;
  sync();
}

/* ---------- ④ 카드뉴스 상세 (사진 → 어떤 상황 → 받는 사람 → 가격) ---------- */
const V = { id: null, i: 0, n: 4 };
function slidesFor(p) {
  const photo = el("section", "slide");
  photo.innerHTML = '<div class="s-photo"><img alt=""></div><div class="s-cap"><span class="tag"></span><h2></h2><p>예시 상품 · 참고용 이미지</p></div>';
  const im = $("img", photo); im.src = p.img; im.alt = p.name; im.style.objectPosition = p.pos || "";
  $(".tag", photo).textContent = p.cat; $("h2", photo).textContent = p.name;

  const text = (no, label, big) => {
    const s = el("section", "slide");
    s.innerHTML = '<div class="s-strip"><img alt=""></div><div class="s-body"><span class="s-no"></span><h3></h3><p class="s-big"></p></div>';
    const i2 = $("img", s); i2.src = p.img; i2.alt = ""; i2.style.objectPosition = p.pos || "50% 50%";
    $(".s-no", s).textContent = no; $("h3", s).textContent = label; $(".s-big", s).textContent = big;
    return s;
  };
  const price = text("03", "가격", "");
  $(".s-big", price).replaceWith(el("p", "s-price", won(p.price)));
  const body = $(".s-body", price);
  body.append(el("p", "s-note", "예시 상품이에요. 실제 판매 상품·가격이 아니며, 후기나 판매 순위 같은 정보도 없어요."));
  const btns = el("div", "s-btns");
  const a = el("button", "btn dark", "이거 말고 다른 거 보기"); a.type = "button";
  a.onclick = () => swapOne(p.id);
  const r = el("button", "btn", "목록에서 빼기"); r.type = "button";
  r.onclick = () => removeOne(p.id);
  btns.append(a, r); body.append(btns);
  return [photo, text("01", "이런 때 좋아요", p.when), text("02", "이런 분께", p.who), price];
}
function renderViewer(id, i = 0) {
  const p = byId.get(id); V.id = id; S.focus = id; markFocus();
  const track = $("#vTrack"); track.replaceChildren(...slidesFor(p));
  const segs = $("#segs"); segs.replaceChildren(); for (let k = 0; k < V.n; k++) segs.append(el("i", "seg"));
  goTo(i, true);
}
function goTo(i, instant) {
  V.i = Math.max(0, Math.min(V.n - 1, i));
  const t = $("#vTrack");
  if (instant) t.classList.add("drag");
  t.style.transform = `translateX(${-V.i * 100}%)`;
  if (instant) { void t.offsetWidth; t.classList.remove("drag"); }
  [...$("#segs").children].forEach((s, k) => s.classList.toggle("on", k <= V.i));
  $("#vPrev").disabled = V.i === 0; $("#vNext").disabled = V.i === V.n - 1;
}
function openViewer(id) { renderViewer(id, 0); $("#viewer").hidden = false; }
function closeViewer() { $("#viewer").hidden = true; V.id = null; }
function initViewer() {
  $("#vClose").onclick = closeViewer;
  $("#vPrev").onclick = () => goTo(V.i - 1);
  $("#vNext").onclick = () => goTo(V.i + 1);
  $("#viewer").addEventListener("click", e => { if (e.target.id === "viewer" || e.target.classList.contains("v-stage")) closeViewer(); });
  const card = $("#vCard"); let x0 = null, moved = false;
  card.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; x0 = e.clientX; moved = false; });
  card.addEventListener("pointermove", e => { if (x0 != null && Math.abs(e.clientX - x0) > 10) moved = true; });
  card.addEventListener("pointerup", e => {
    if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
    if (moved && Math.abs(dx) > 40) return goTo(V.i + (dx < 0 ? 1 : -1));
    if (!moved && !e.target.closest("button")) { const r = card.getBoundingClientRect(); goTo(V.i + (e.clientX - r.left < r.width * .35 ? -1 : 1)); }
  });
  card.addEventListener("pointercancel", () => { x0 = null; });
  document.addEventListener("keydown", e => {
    if ($("#viewer").hidden) return;
    if (e.key === "Escape") closeViewer();
    else if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) {
      if (e.key === "ArrowRight") goTo(V.i + 1); else if (e.key === "ArrowLeft") goTo(V.i - 1);
    }
  });
}

/* ---------- ⑤ 체험 모드: 키가 없을 때 단어만 찾아서 움직임 ---------- */
function parseBudget(t) {
  if (/제한\s*없|상관\s*없/.test(t)) return "none";
  let m = t.match(/(\d+(?:\.\d+)?)\s*만\s*(?:(\d+)\s*천)?/);
  if (m) return Math.round(+m[1] * 10000 + (m[2] ? m[2] * 1000 : 0));
  m = t.match(/(\d+)\s*천\s*원?/); if (m) return m[1] * 1000;
  m = t.match(/(\d{4,6})\s*원/); if (m) return +m[1];
  return null;
}
const STOP = new Set(["선물", "세트", "미니", "상자", "박스", "작은"]);
const nameHit = (p, t) => p.name.split(/[\s&()]+/).some(w => w.length > 1 && !STOP.has(w) && t.includes(w));
const idsOf = list => list.map(p => p.id);

function demo(t) {
  const b = parseBudget(t);
  if (b === "none") S.budget = null; else if (b != null) S.budget = b;
  const bTxt = S.budget != null ? ` ${won(S.budget)} 이하로` : "";
  const cats = CATS.filter(c => t.includes(c.name) || c.words.some(w => t.includes(w)));
  const named = PRODUCTS.filter(p => nameHit(p, t));
  const swapWord = /(이거|이건|이것|그거|그건|저거|이\s*상품|이\s*선물).*(말고|빼고|대신|바꿔|다른)|다른\s*(거|것|상품|선물)|바꿔/.test(t);

  if (swapWord && !(cats.length && /말고|빼/.test(t) && !/이거|이건|그거|그건/.test(t))) {
    const target = (named.find(p => S.shown.includes(p.id)) || {}).id || S.focus;
    if (target && S.shown.includes(target)) return { reply: "그 상품 하나만 같은 조건의 다른 선물로 바꿨어요.", replace: target };
    return { reply: "어떤 상품을 바꿀지 알려 주세요. 카드를 눌러 상세를 열거나 ‘다른 거 보기’를 누른 뒤 “이거 말고 다른 거”라고 하면 그 하나만 바꿔 드려요." };
  }
  // '○○ 빼줘 / ○○ 말고' : 그 단어 바로 뒤(6글자 안)에 빼는 말이 있을 때만 그 항목을 뺌
  const dropRe = /빼|지워|삭제|제외|없애|말고/;
  const wasDropped = ws => ws.some(w => { const i = t.indexOf(w); return i >= 0 && dropRe.test(t.slice(i + w.length, i + w.length + 6)); });
  const catWords = c => [c.name, ...c.words].filter(w => t.includes(w));
  const nameWords = p => p.name.split(/[\s&()]+/).filter(w => w.length > 1 && !STOP.has(w) && t.includes(w));
  const dropC = cats.filter(c => wasDropped(catWords(c))), keepC = cats.filter(c => !dropC.includes(c));
  const dropP = named.filter(p => wasDropped(nameWords(p))), keepP = named.filter(p => !dropP.includes(p));
  if (dropC.length || dropP.length) {
    const gone = new Set([...PRODUCTS.filter(p => dropC.some(c => c.name === p.cat)), ...dropP].map(p => p.id));
    let ids = S.shown.filter(id => !gone.has(id));
    if (keepC.length || keepP.length) ids = [...new Set([...ids, ...keepC.flatMap(c => catPick(c.name)), ...idsOf(keepP.filter(withinBudget))])];
    return { reply: `${[...dropC.map(c => c.name), ...dropP.map(p => p.name)].join(", ")}을(를) 뺐어요.`, ids };
  }
  const add = /추가|같이|더\s|도\s*(보여|넣|추가|줘)|[가-힣]도$/.test(t);
  if (cats.length || named.length) {
    let ids = [];
    cats.forEach(c => ids.push(...catPick(c.name)));
    ids.push(...idsOf(named.filter(withinBudget)));
    ids = [...new Set(ids)];
    if (add) ids = [...new Set([...S.shown, ...ids])];
    if (!ids.length) return { reply: "말씀하신 예산에 맞는 상품이 없어요. 예산을 조금 올려 볼까요?" };
    return { reply: `${cats.length ? cats.map(c => c.name).join("·") + " 선물" : "요청하신 상품"}${bTxt} ${ids.length}개를 골랐어요. 마음에 안 드는 건 카드의 ‘다른 거 보기’로 하나만 바꿀 수 있어요.`, ids };
  }
  if (b != null && b !== "none") {       // 예산만 말한 경우: 지금 보이는 카테고리(없으면 전체)에서 예산에 맞게
    const names = [...new Set(S.shown.map(id => byId.get(id).cat))];
    const ids = [];
    (names.length ? names : CATS.map(c => c.name)).forEach(n => ids.push(...catPick(n)));
    return { reply: `${won(S.budget)} 이하로 ${ids.length}개만 남겼어요.`, ids: ids.length ? ids : S.shown };
  }
  const mix = CATS.flatMap(c => catPick(c.name).slice(0, 2));
  return { reply: "어떤 날, 누구에게 줄 선물인지 알려 주시면 더 좁혀 드릴게요. 우선 여러 상황의 예시를 보여 드려요.\n(체험 모드는 ‘생일·집들이·감사·기념일·응원’ 같은 단어를 찾아요.)", ids: mix };
}
function catPick(name) {
  const all = PRODUCTS.filter(p => p.cat === name), ok = all.filter(withinBudget);
  return idsOf((ok.length ? ok : []).slice(0, FIRST_N));
}

/* ---------- ⑥ Gemini ---------- */
async function askGemini(text, key) {
  const b = parseBudget(text); if (b === "none") S.budget = null; else if (b != null) S.budget = b;
  const list = PRODUCTS.map(p => ({ id: p.id, 상황: p.cat, 이름: p.name, 가격: p.price, 좋은때: p.when, 받는사람: p.who }));
  const system =
    "너는 선물 추천 서비스 GIFT PICK의 상담원이다. 아래 '예시 상품' 목록 안에서만 고른다. 목록에 없는 상품·할인·재고·후기·순위를 지어내지 않는다.\n" +
    "규칙: ① ids = 이번 답변 뒤 화면에 보일 전체 상품 번호(4~8개 권장, 예산·상황·받는 사람에 맞게. 추가·삭제 요청은 현재 화면 목록에 반영). replace_id = 0.\n" +
    "② 사용자가 특정 상품 '하나'만 다른 걸로 바꿔 달라고 하면(예: '이거 말고 다른 거') replace_id에 그 상품 번호(‘이거’는 현재 선택 상품)를 넣는다. 이때 ids는 현재 화면 번호 그대로, 새 상품은 코드가 같은 조건으로 고르니 이름을 말하지 않는다.\n" +
    "③ reply는 한국어 존댓말 1~2문장.\n" +
    "예시 상품: " + JSON.stringify(list) +
    "\n현재 화면 번호: " + JSON.stringify(S.shown) + "\n현재 선택한 상품 번호: " + JSON.stringify(S.focus) +
    "\n예산 상한(원): " + JSON.stringify(S.budget);
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [...S.history.slice(-8), { role: "user", parts: [{ text }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: { type: "OBJECT", properties: { reply: { type: "STRING" }, ids: { type: "ARRAY", items: { type: "INTEGER" } }, replace_id: { type: "INTEGER" } }, required: ["reply", "ids", "replace_id"] }
      }
    })
  });
  if (!res.ok) throw new Error(res.status === 429 ? "무료 사용 횟수를 다 썼어요." : "AI 연결에 문제가 생겼어요(" + res.status + ").");
  const data = await res.json();
  const out = JSON.parse(data.candidates[0].content.parts.map(p => p.text || "").join(""));
  S.history.push({ role: "user", parts: [{ text }] }, { role: "model", parts: [{ text: out.reply }] });
  const ids = [...new Set(out.ids || [])].filter(i => byId.has(i));
  const rep = S.shown.includes(out.replace_id) ? out.replace_id : null;
  return rep ? { reply: out.reply, replace: rep } : { reply: out.reply, ids };
}

/* ---------- ⑦ 채팅 ---------- */
function say(who, text, pending) {
  const m = el("div", "msg " + who + (pending ? " pending" : ""), text);
  $("#log").append(m); $("#log").scrollTop = 1e9;
  if (who === "ai") $("#dockLast").textContent = text;
  return m;
}
function enterShop() {
  $("#home").hidden = true; $("#shop").hidden = false;
  if (!$("#quick").children.length) ["3만 원 이하만", "이거 말고 다른 거", "감사 선물도 추가"].forEach(t => {
    const b = el("button", null, t); b.type = "button"; b.onclick = () => send(t); $("#quick").append(b);
  });
  sizeDock();
}
const lock = on => document.querySelectorAll("form[data-chat] .go").forEach(b => b.disabled = on);

async function send(text) {
  text = (text || "").trim();
  if (!text || S.busy) return;
  S.busy = true; lock(true);
  enterShop(); say("me", text);
  const pend = say("ai", "어울리는 선물을 고르고 있어요", true);
  if (!S.shown.length) showPlaceholders(FIRST_N);
  const t0 = performance.now();
  let out;
  try {
    const key = store.get();
    out = key ? await askGemini(text, key) : demo(text);
  } catch (e) {
    out = demo(text); out.reply = e.message + " 체험 모드로 대신 찾았어요.\n" + out.reply;
  }
  const rest = 1000 - (performance.now() - t0); if (rest > 0) await wait(rest);
  pend.classList.remove("pending"); pend.textContent = out.reply; $("#dockLast").textContent = out.reply;
  if (out.replace) await swapOne(out.replace);
  else if (out.ids) { S.shown = out.ids; if (S.focus && !S.shown.includes(S.focus)) S.focus = null; sync(); }
  else { clearPlaceholders(); sync(); }
  $("#log").scrollTop = 1e9;
  S.busy = false; lock(false);
}

/* ---------- ⑧ 시작 ---------- */
function resetAll() {
  closeViewer(); clearPlaceholders();
  cards.forEach(c => c.remove()); cards.clear();
  Object.assign(S, { shown: [], focus: null, budget: null, history: [], seen: new Set() });
  $("#log").replaceChildren(); $("#dockLast").textContent = ""; $("#grid").replaceChildren();
  $("#chat").classList.remove("open");
  $("#shop").hidden = true; $("#home").hidden = false;
}
function sizeDock() { document.documentElement.style.setProperty("--dock", $("#chat").offsetHeight + "px"); }
function modeLabel() { const k = !!store.get(); $("#modeTxt").textContent = k ? "Gemini 연결됨" : "체험 모드"; $("#modeBtn").classList.toggle("on", k); }

function init() {
  ["친구 집들이 선물, 3만 원 이하로", "엄마 생일인데 꽃 말고 오래 쓰는 걸로", "시험 앞둔 동생 응원 선물"].forEach(t => {
    const b = el("button", null, t); b.type = "button"; b.onclick = () => send(t); $("#examples").append(b);
  });
  CATS.forEach(c => {
    const t = el("button", "tile"); t.type = "button";
    t.innerHTML = '<span class="pic" style="display:block"><img alt="" loading="lazy"></span><b></b><small></small>';
    $("img", t).src = c.img; $("b", t).textContent = c.name; $("small", t).textContent = c.hint;
    t.onclick = () => send(c.name + " 선물");
    $("#catTiles").append(t);
  });
  document.querySelectorAll("form[data-chat]").forEach(f => f.onsubmit = e => {
    e.preventDefault(); const i = $("input", f), v = i.value; if (S.busy) return; i.value = ""; send(v);
  });
  initViewer();
  $("#logo").onclick = resetAll;
  $("#dockToggle").onclick = () => {
    const o = $("#chat").classList.toggle("open");
    $("#dockToggle").textContent = o ? "대화 접기" : "대화 펼치기"; $("#dockToggle").setAttribute("aria-expanded", o);
    sizeDock(); $("#log").scrollTop = 1e9;
  };
  if ("ResizeObserver" in window) new ResizeObserver(sizeDock).observe($("#chat"));
  $("#modeBtn").onclick = () => { $("#keyInput").value = ""; $("#dlg").showModal(); };
  $("#keyCancel").onclick = () => $("#dlg").close();
  $("#keySave").onclick = () => { store.set($("#keyInput").value.trim()); modeLabel(); $("#dlg").close(); };
  modeLabel();
}
init();
})();
