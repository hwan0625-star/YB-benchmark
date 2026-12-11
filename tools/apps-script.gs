// 할 일 체크판 저장소 (Google Apps Script). script.google.com 새 프로젝트에 붙여넣고
// 아래 비밀번호를 바꾼 뒤: 배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자)
// 바꾼 비밀번호는 GitHub 에 올리지 않는다.
var TEAM_CODE = '여기를-팀-비밀번호로-바꾸기';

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
  var name = String(op.name || '').trim().slice(0, 12), text = String(op.text || '').trim().slice(0, 80);
  if (op.type === 'addMember' && name && db.members.indexOf(name) < 0 && db.members.length < 10) db.members.push(name);
  if (op.type === 'delMember') {
    db.members = db.members.filter(function (m) { return m !== op.name; });
    db.items = db.items.filter(function (i) { return i.who !== op.name; });
  }
  if (op.type === 'add' && text && db.members.indexOf(op.who) >= 0 && db.items.length < 300)
    db.items.push({ id: String(op.id), who: op.who, text: text, date: op.today, done: '' });
  if (op.type === 'toggle') db.items.forEach(function (i) { if (i.id === op.id) i.done = op.done ? op.today : ''; });
  if (op.type === 'del') db.items = db.items.filter(function (i) { return i.id !== op.id; });
  if (op.today) {
    var old = new Date(Date.parse(op.today) - 14 * 86400000).toISOString().slice(0, 10);
    db.items = db.items.filter(function (i) { return !i.done || i.done >= old; });
  }
  return db;
}
