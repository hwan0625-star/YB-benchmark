// 할 일·팀 일정 저장소 (Google Apps Script). script.google.com 새 프로젝트에 붙여넣고
// 아래 비밀번호를 바꾼 뒤: 배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자)
// 바꾼 비밀번호는 GitHub 에 올리지 않는다.
// 비밀번호는 스크립트 속성 'code'(프로젝트 설정 → 스크립트 속성)에 넣어 두면
// 이 파일을 새로 붙여넣어도 바뀌지 않는다. 속성이 없을 때만 아래 값을 쓴다.
var TEAM_CODE = PropertiesService.getScriptProperties().getProperty('code') || '여기를-팀-비밀번호로-바꾸기';

function doPost(e) {
  var body = JSON.parse(e.postData.contents);
  if (body.code !== TEAM_CODE) return out({ error: 'code' });
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var store = PropertiesService.getScriptProperties(), n = Number(store.getProperty('n') || 0), json = '';
    for (var i = 0; i < n; i++) json += store.getProperty('db' + i);
    var db = apply(JSON.parse(json || '{}'), body.op || {});
    var text = JSON.stringify(db), parts = {}, k = 0;
    for (; k * 2500 < text.length; k++) parts['db' + k] = text.substr(k * 2500, 2500);
    parts.n = String(k);
    store.setProperties(parts);
    return out({ db: db });
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function apply(db, op) {
  db.members = db.members || []; db.items = db.items || [];
  var name = String(op.name || '').trim().slice(0, 12).trim(), text = String(op.text || '').trim().slice(0, 80);
  // 담당(who)과 날짜(date)는 안 정했으면 빈 값
  var who = db.members.indexOf(op.who) >= 0 ? op.who : '';
  var date = op.date === undefined ? op.today : /^\d{4}-\d{2}-\d{2}$/.test(op.date) ? op.date : '';
  // 필수 항목: 리더가 정하고 매일 새로 체크한다. done = { 날짜: [체크한 이름] }
  if (!db.musts) db.musts = [{ id: 'log', text: '개인 작업 일지', each: true, done: {} }];
  if (db.members.indexOf(db.leader) < 0) db.leader = '';
  var lead = !!db.leader && op.by === db.leader;
  // 노션 주소는 공유 저장소에만 둔다(공개 코드에 적지 않음). https 노션 주소만 받는다
  db.notion = db.notion || '';
  db.notionLinks = db.notionLinks || {};
  if (op.type === 'setNotionLinks' && lead) {
    var okUrl = function (u) { return u.length <= 500 && /^https:\/\/([a-z0-9-]+\.)*notion\.(so|site|com)([\/?#]\S*)?$/i.test(u); };
    var base = String(op.url || '').trim();
    if (!base || okUrl(base)) db.notion = base;
    var nl = {};
    ['log', 'meet', 'plan', 'compare', 'questions'].forEach(function (k) {
      var v = String((op.links || {})[k] || '').trim();
      if (v && okUrl(v)) nl[k] = v;
    });
    db.notionLinks = nl;
  }
  if (op.type === 'setNotion' && lead) {
    var url = String(op.url || '').trim();
    if (!url || (url.length <= 500 && /^https:\/\/([a-z0-9-]+\.)*notion\.(so|site|com)([\/?#]\S*)?$/i.test(url))) db.notion = url;
  }
  if (op.type === 'setLeader' && !db.leader && db.members.indexOf(op.name) >= 0) db.leader = op.name;
  if (op.type === 'dropLeader' && lead) db.leader = '';
  if (op.type === 'addMust' && lead && text && db.musts.length < 10 && !db.musts.some(function (m) { return m.text === text; }))
    db.musts.push({ id: String(op.id), text: text, each: !!op.each, done: {} });
  if (op.type === 'delMust' && lead) db.musts = db.musts.filter(function (m) { return m.id !== op.id; });
  if (op.type === 'mustToggle' && db.members.indexOf(op.me) >= 0) db.musts.forEach(function (m) {
    if (m.id !== op.id) return;
    var list = m.done[op.today] || [];
    // 각자: 내 체크만 바꿈. 팀에서 한 번: 먼저 한 사람 이름을 남기고, 끄면 비움
    if (m.each) { list = list.filter(function (n) { return n !== op.me; }); if (op.done) list.push(op.me); }
    else list = !op.done ? [] : list.length ? list : [op.me];
    if (list.length) m.done[op.today] = list; else delete m.done[op.today];
  });
  if (op.type === 'addMember' && name && db.members.indexOf(name) < 0 && db.members.length < 10) db.members.push(name);
  if (op.type === 'delMember') {
    db.members = db.members.filter(function (m) { return m !== op.name; });
    db.items = db.items.filter(function (i) { return i.who !== op.name; });
  }
  if (op.type === 'add' && text && db.items.length < 300 && !db.items.some(function (i) { return i.id === String(op.id); }))
    db.items.push({ id: String(op.id), who: who, text: text, date: date, done: '' });
  db.items.forEach(function (i) {
    if (i.id !== op.id) return;
    if (op.type === 'toggle') i.done = op.done ? op.today : '';
    if (op.type === 'edit' && text) { i.text = text; i.who = who; i.date = date; }
  });
  if (op.type === 'del') db.items = db.items.filter(function (i) { return i.id !== op.id; });
  // 정리판: 주제 후보·아이디어·역할 글과 의견. 이름은 팀에 등록된 이름(별명)만 쓴다
  db.posts = db.posts || [];
  var isMe = db.members.indexOf(op.me) >= 0, ptitle = String(op.ptitle || '').trim().slice(0, 40), ptext = String(op.ptext || '').trim().slice(0, 300);
  if (op.type === 'addPost' && isMe && ptitle && ['topic', 'idea', 'role'].indexOf(op.kind) >= 0 && db.posts.length < 80 && !db.posts.some(function (p) { return p.id === String(op.id); }))
    db.posts.push({ id: String(op.id), who: op.me, kind: op.kind, title: ptitle, text: ptext, votes: [], replies: [], at: String(op.today || '') });
  if (op.type === 'delPost') db.posts = db.posts.filter(function (p) { return p.id !== op.id || (p.who !== op.me && !lead); });
  db.posts.forEach(function (p) {
    if (p.id !== op.id) return;
    if (op.type === 'editPost' && isMe && p.who === op.me && ptitle) { p.title = ptitle; p.text = ptext; }
    if (op.type === 'votePost' && isMe) { p.votes = p.votes.filter(function (n) { return n !== op.me; }); if (op.on) p.votes.push(op.me); }
    if (op.type === 'reply' && isMe && text && p.replies.length < 20 && !p.replies.some(function (r) { return r.id === String(op.rid); }))
      p.replies.push({ id: String(op.rid), who: op.me, text: String(op.text || '').trim().slice(0, 200) });
    if (op.type === 'delReply') p.replies = p.replies.filter(function (r) { return r.id !== op.rid || (r.who !== op.me && !lead); });
  });
  // 공지판: 팀원 누구나 글·링크를 올리고 고정은 3개까지. 처음 한 번만 첫 공지를 넣는다
  if (!db.notices) db.notices = [{ id: 'n-first', who: '운영', title: '12/17 주제 확정·튜터 승인에서 정할 것 4가지', text: '① 팀 이름 (지금은 GIFT PICK 후보)\n② 쇼핑몰 한 줄 소개 ("대상 × 기준" 모양)\n③ 카테고리 2~3개\n④ 튜터께 질문: 외부 AI API(Gemini 같은 것)를 서비스에 써도 되나요?\n\n자세한 내용은 팀 문서 › 오늘 회의에서 봐요. 모두 확정 전 초안이에요.', link: 'https://hwan0625-star.github.io/YB-benchmark/#docs/meet', pin: true, at: '2026-12-16' }];
  var ntitle = String(op.ntitle || '').trim().slice(0, 40), ntext = String(op.ntext || '').trim().slice(0, 500), nlink = String(op.nlink || '').trim();
  if (!/^https:\/\/[^\s<>"']{1,300}$/i.test(nlink)) nlink = '';
  if (op.type === 'addNotice' && isMe && (ntitle || ntext) && !db.notices.some(function (n) { return n.id === String(op.id); })) {
    if (db.notices.length >= 40) { var oldest = -1; db.notices.forEach(function (n, i) { if (oldest < 0 && !n.pin) oldest = i; }); if (oldest >= 0) db.notices.splice(oldest, 1); }
    if (db.notices.length < 40) db.notices.push({ id: String(op.id), who: op.me, title: ntitle, text: ntext, link: nlink, pin: false, at: String(op.today || '') });
  }
  if (op.type === 'delNotice') db.notices = db.notices.filter(function (n) { return n.id !== op.id || !isMe || (n.who !== op.me && !lead); });
  db.notices.forEach(function (n) {
    if (n.id !== op.id || !isMe) return;
    if (op.type === 'editNotice' && (n.who === op.me || lead) && (ntitle || ntext)) { n.title = ntitle; n.text = ntext; n.link = nlink; }
    if (op.type === 'pinNotice') {
      if (!op.on) n.pin = false;
      else if (db.notices.filter(function (x) { return x.pin; }).length < 3) n.pin = true;
    }
  });
  // 끝낸 지 60일 지난 것만 정리
  if (op.today) {
    var old = new Date(Date.parse(op.today) - 60 * 86400000).toISOString().slice(0, 10);
    db.items = db.items.filter(function (i) { return !i.done || i.done >= old; });
    db.musts.forEach(function (m) { for (var d in m.done) if (d < old) delete m.done[d]; });
  }
  return db;
}
