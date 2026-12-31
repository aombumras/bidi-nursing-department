// ส่วนกลางที่หน้าเว็บและหน้าผู้ดูแลใช้ร่วมกัน
'use strict';
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzzND8Kvi6-YsuCiQjrviN778yy-6Be2ANHot7YM11IZQMmKyqMgU5cw9-GGuchM6pA/exec';
const LISTS = ['slides', 'executives', 'news', 'congratulations', 'compliments', 'albums'];
const PARTS = ['settings', ...LISTS];
const MENUS = [['home', 'หน้าหลัก'], ['executives', 'ทีมบริหาร'], ['news', 'ประกาศสำคัญ'], ['congratulations', 'แสดงความยินดี'], ['compliments', 'คำชมเชย'], ['albums', 'กิจกรรม'], ['contact', 'ติดต่อเรา']];
const OLD_LOGO = '1j0y2t7SoiCBsLEoq5znLusReYwhp7RxV'; // โลโก้ BIDI เดิมในชีต ใช้ logo.png แทน

const ICONS = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.500V20h13V9.500M10 20v-5.500h4V20"/>',
  executives: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.4-4 3-6 6.500-6s6.100 2 6.500 6"/><path d="M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.600c2 .9 3.200 2.700 3.500 5.400"/>',
  units: '<path d="M5 21V4.500h14V21M3 21h18"/><path d="M12 7.500v5M9.500 10h5M10 21v-4.500h4V21"/>',
  albums: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.600"/><path d="m4 17.500 5-4.500 3.500 3 3.500-3.500 4.500 4.500"/>',
  compliments: '<path d="M12 20C5.500 15.800 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-2.500 6.800-9 11z"/>',
  congratulations: '<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7 5-2.700 5 2.700-1.500-7"/>',
  news: '<path d="M4 10v4h3l7 4.500v-13L7 10z"/><path d="M17.500 9a4.200 4.200 0 0 1 0 6"/>',
  contact: '<path d="M6 3.500h3.200l1.500 4.300-2.100 1.500a12 12 0 0 0 6 6l1.600-2.100 4.300 1.500V18a2.500 2.500 0 0 1-2.700 2.500C10.500 20 4 13.500 3.500 6.200A2.500 2.500 0 0 1 6 3.500z"/>',
  camera: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  edit: '<path d="m4 20 1-4.500L16.500 4 20 7.500 8.500 19z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4.500 3.500-6.500 7.500-6.500s6.900 2 7.500 6.500"/>',
  calendar: '<rect x="4" y="5.500" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  slides: '<rect x="6.500" y="5" width="11" height="14" rx="1.500"/><path d="M3 8v8M21 8v8"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="m8 5.500 10 6.500-10 6.500z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  up: '<path d="m6 14 6-6 6 6"/>',
  down: '<path d="m6 10 6 6 6-6"/>',
  settings: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h4"/>',
  out: '<path d="M14 4H5v16h9M10 12h10m-3.500-3.500L20 12l-3.500 3.500"/>',
  image: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="m5 17 4.500-4.500 3 2.800 3-3 4 4"/>'
};

const icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.image}</svg>`;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const imgKey = part => part === 'albums' ? 'coverUrl' : 'imageUrl';
const isFb = url => String(url || '').startsWith('fb:');
const plain = v => /^https?:\/\//.test(v || '') ? '' : (v || '');
const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

// ชีตแปลงวันที่เป็นข้อความอังกฤษไว้ จึงแปลงกลับเป็นแบบไทย (ปี 69 ที่ชีตอ่านเป็น 1969 คือ 2569)
function thDate(v) {
  const m = /^[A-Z][a-z]{2} ([A-Z][a-z]{2}) (\d{2}) (\d{4}) /.exec(v || '');
  if (!m) return v || '';
  let y = +m[3];
  y = y < 2000 ? y + 600 : y < 2400 ? y + 543 : y;
  return `${+m[2]} ${TH_MONTHS['JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[1]) / 3]} ${y}`;
}

// ลิงก์รูปจาก Facebook มีเวลาหมดอายุอยู่ในค่า oe
function linkExpired(url) {
  const m = /(?:fbcdn\.net|fbsbx\.com|cdninstagram\.com)/.test(url || '') && /[?&]oe=([0-9a-f]+)/i.exec(url);
  return !!m && parseInt(m[1], 16) * 1000 < Date.now();
}

function getMenus(settings) {
  let saved = [];
  try { saved = JSON.parse(settings.menusJson) || []; } catch {}
  return MENUS.map(([id, label]) => ({ id, label: saved.find(m => m.id === id)?.label || label }));
}

const loadScript = src => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = src; s.onload = ok; s.onerror = () => no(new Error('โหลด ' + src + ' ไม่ได้'));
  document.head.append(s);
});

// ข้อมูลเดิมมีรูปหน้าปกรูปเดียว จึงใช้เป็นสไลด์แรก
const withSlides = d => ({ ...d, slides: d.slides || (d.settings?.heroImg ? [{ id: 'slide_1', title: '', detail: '', imageUrl: d.settings.heroImg }] : []) });

async function loadSnapshot() {
  if (!window.SITE_SNAPSHOT) await loadScript('snapshot.js');
  return withSlides(structuredClone(window.SITE_SNAPSHOT));
}

// อ่านจาก Google Sheet เดิม ใช้ก่อนย้ายเข้า Firebase
function loadSheet() {
  return new Promise((ok, no) => {
    const cb = 'sheetCb' + Date.now(), s = document.createElement('script');
    const end = () => { clearTimeout(t); s.remove(); window[cb] = () => {}; };
    const t = setTimeout(() => { end(); no(new Error('อ่านข้อมูลจากชีตนานเกินไป')); }, 40000);
    window[cb] = r => { end(); r?.status === 'success' && r.data ? ok(withSlides(r.data)) : no(new Error(r?.message || 'อ่านข้อมูลจากชีตไม่ได้')); };
    s.onerror = () => { end(); no(new Error('เชื่อมต่อชีตไม่ได้')); };
    s.src = `${SHEET_URL}?callback=${cb}&t=${Date.now()}`;
    document.head.append(s);
  });
}

// ==================== Firebase ====================
const FB = (() => {
  const c = window.SITE_CONFIG || {}, on = !!(c.projectId && c.apiKey);
  const root = `projects/${c.projectId}/databases/(default)/documents`;
  const api = `https://firestore.googleapis.com/v1/${root}`;
  const KEY = 'nursing-admin';
  let me = null;
  try { me = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const keep = v => { me = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };
  const fail = (code, message) => Object.assign(new Error(message), { code });

  function explain(m) {
    if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(m)) return fail('CREDENTIAL', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    if (/TOO_MANY/.test(m)) return fail('WAIT', 'ลองผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่');
    if (/OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED|CONFIGURATION_NOT_FOUND/.test(m)) return fail('SETUP', 'ยังไม่ได้เปิดการเข้าสู่ระบบแบบ Email/Password ใน Firebase');
    if (/API key/i.test(m)) return fail('SETUP', 'ค่า apiKey ใน config.js ไม่ถูกต้อง');
    if (/PERMISSION_DENIED/.test(m)) return fail('DENIED', 'บัญชีนี้ยังไม่มีสิทธิ์ผู้ดูแลในกฎของ Firebase');
    if (/RESOURCE_EXHAUSTED/.test(m)) return fail('QUOTA', 'โควตาฟรีของ Firebase วันนี้เต็มแล้ว');
    if (/UNAUTHENTICATED|TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_DISABLED|USER_NOT_FOUND/.test(m)) return fail('LOGIN', 'หมดเวลาเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่');
    if (/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(m)) return fail('CONFLICT', 'มีผู้อื่นแก้ไขพร้อมกัน กรุณาลองอีกครั้ง');
    return fail('OTHER', 'ทำรายการไม่สำเร็จ: ' + m.slice(0, 140));
  }
  async function call(url, body, token) {
    const formBody = body instanceof URLSearchParams;
    const headers = { ...(body && !formBody && { 'Content-Type': 'application/json' }), ...(token && { Authorization: 'Bearer ' + token }) };
    let res;
    for (let n = 0; ; n++) { // ลองซ้ำเมื่อสัญญาณสะดุดหรือเซิร์ฟเวอร์ไม่ว่าง
      try { res = await fetch(url, body ? { method: 'POST', headers, body: formBody ? body : JSON.stringify(body) } : { headers }); }
      catch { if (n < 2) { await new Promise(r => setTimeout(r, 600 * (n + 1))); continue; } throw fail('NETWORK', 'เชื่อมต่ออินเทอร์เน็ตไม่ได้ กรุณาตรวจสอบสัญญาณแล้วลองใหม่'); }
      if (res.status >= 500 && n < 2) { await new Promise(r => setTimeout(r, 600 * (n + 1))); continue; }
      break;
    }
    const j = await res.json().catch(() => ({})), e = (Array.isArray(j) ? j[0] : j)?.error;
    if (!res.ok || e) throw explain(`${e?.status || res.status} ${e?.message || ''}`);
    return j;
  }

  const acc = 'https://identitytoolkit.googleapis.com/v1/accounts:';
  async function login(email, password) {
    const j = await call(`${acc}signInWithPassword?key=${c.apiKey}`, { email, password, returnSecureToken: true });
    keep({ email: j.email, uid: j.localId, token: j.idToken, refresh: j.refreshToken, until: Date.now() + j.expiresIn * 1000 });
  }
  const reset = email => call(`${acc}sendOobCode?key=${c.apiKey}`, { requestType: 'PASSWORD_RESET', email });
  async function token() {
    if (!me) throw fail('LOGIN', 'กรุณาเข้าสู่ระบบ');
    if (Date.now() > me.until - 120000) {
      try {
        const j = await call(`https://securetoken.googleapis.com/v1/token?key=${c.apiKey}`, new URLSearchParams({ grant_type: 'refresh_token', refresh_token: me.refresh }));
        keep({ ...me, token: j.id_token, refresh: j.refresh_token, until: Date.now() + j.expires_in * 1000 });
      } catch (e) { if (['NETWORK', 'OTHER'].includes(e.code)) throw e; keep(null); throw fail('LOGIN', 'หมดเวลาเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่'); }
    }
    return me.token;
  }
  // เอกสารตรวจสิทธิ์ไม่มีอยู่จริง: ผู้ดูแลได้ "ไม่พบ" คนอื่นได้ "ไม่มีสิทธิ์"
  async function checkAdmin() {
    try { await call(`${api}/check/admin`, null, await token()); } catch (e) { if (!/NOT_FOUND|404/.test(e.message)) throw e; }
  }

  // แต่ละส่วนของเว็บเก็บเป็นหนึ่งเอกสาร อ่านทั้งเว็บด้วยคำขอเดียว
  async function load(parts) {
    const j = await call(`${api}:batchGet?key=${c.apiKey}`, { documents: parts.map(p => `${root}/site/${p}`) });
    const out = {};
    for (const r of j) if (r.found) out[r.found.name.split('/').pop()] = { data: JSON.parse(r.found.fields.json.stringValue), time: r.found.updateTime };
    return out;
  }
  const commit = async writes => call(`${api}:commit`, { writes }, await token());

  // แก้จากข้อมูลล่าสุดเสมอ ถ้ามีผู้ดูแลอีกคนบันทึกตัดหน้า จะอ่านใหม่แล้วทำซ้ำ จึงไม่ทับกัน
  async function change(part, fn) {
    for (let n = 0; ; n++) {
      const cur = (await load([part]))[part], data = fn(cur ? cur.data : part === 'settings' ? {} : []);
      const json = JSON.stringify(data);
      if (new Blob([json]).size > 950000) throw fail('BIG', 'ข้อมูลในส่วนนี้มากเกินไป กรุณาลบรายการเก่าก่อน');
      try {
        await commit([{ update: { name: `${root}/site/${part}`, fields: { json: { stringValue: json }, by: { stringValue: me?.email || '' }, at: { stringValue: new Date().toISOString() } } }, currentDocument: cur ? { updateTime: cur.time } : { exists: false } }]);
        return data;
      } catch (e) { if (e.code !== 'CONFLICT' || n > 3) throw e; }
    }
  }

  const doc = (col, id, url) => {
    const i = url.indexOf(',');
    return { update: { name: `${root}/${col}/${id}`, fields: { mime: { stringValue: url.slice(5, url.indexOf(';')) }, data: { bytesValue: url.slice(i + 1) } } }, currentDocument: { exists: false } };
  };
  async function upload(img) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    try { await commit([doc('thumbs', id, img.thumb), doc('images', id, img.full)]); }
    catch (e) { if (e.code !== 'CONFLICT') throw e; } // รหัสสุ่มใหม่ทุกครั้ง ถ้าซ้ำแปลว่าส่งสำเร็จไปแล้วก่อนสัญญาณหลุด
    return 'fb:' + id;
  }
  async function removeImage(url) {
    if (!isFb(url)) return;
    try { await commit(['thumbs', 'images'].map(k => ({ delete: `${root}/${k}/${url.slice(3)}` }))); } catch (e) { console.warn('ลบรูปเก่าไม่สำเร็จ', e); }
  }

  const jobs = new Map();
  function image(url, col) { // รูปไม่เคยเปลี่ยนเนื้อหา จึงจำไว้ในเครื่องผู้ชมได้ตลอด
    const path = `${api}/${col}/${encodeURIComponent(url.slice(3))}`;
    if (!jobs.has(path)) {
      const job = (async () => {
        let box = null;
        try { box = await caches.open('nursing-images'); const hit = await box.match(path); if (hit) return URL.createObjectURL(await hit.blob()); } catch {}
        const f = (await call(`${path}?key=${c.apiKey}`)).fields, bin = atob(f.data.bytesValue), a = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
        const blob = new Blob([a], { type: f.mime.stringValue });
        box?.put(path, new Response(blob)).catch(() => {});
        return URL.createObjectURL(blob);
      })();
      job.catch(() => jobs.delete(path));
      jobs.set(path, job);
    }
    return jobs.get(path);
  }
  return { on, login, logout: () => keep(null), user: () => me, reset, checkAdmin, load, change, upload, removeImage, image };
})();

// ==================== รูปภาพ ====================
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function setImg(el, url, col = 'images') {
  const key = col + url;
  if (el.dataset.now === key) return;
  el.dataset.now = key;
  if (!isFb(url)) { if (url) el.src = url; else el.removeAttribute('src'); return; }
  el.src = BLANK;
  FB.image(url, col).then(src => { if (el.dataset.now === key) el.src = src; })
    .catch(e => { console.warn(e); if (el.dataset.now === key) { delete el.dataset.now; el.dispatchEvent(new Event('error')); } });
}
const noPic = () => `<div class="nopic">${icon('image')}<span>รอปรับปรุงรูปภาพ</span></div>`;
const pic = (url, alt) => !url || linkExpired(url) ? noPic()
  : `<img ${isFb(url) ? `src="${BLANK}" data-fb="${esc(url)}"` : `src="${esc(url)}" loading="lazy"`} alt="${esc(alt || '')}">`;
const seen = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) { seen.unobserve(x.target); setImg(x.target, x.target.dataset.fb, 'thumbs'); }
}), { rootMargin: '400px' });
const watchImages = () => document.querySelectorAll('img[data-fb]:not([data-now])').forEach(el => seen.observe(el));
document.addEventListener('error', e => { // รูปเสีย: แสดงกรอบแทนภาพแตก
  const t = e.target;
  if (t.tagName !== 'IMG') return;
  if (t.closest('.card .media, .thumb')) t.outerHTML = noPic();
  else if (t.id === 'chief-img' || t.closest('.slide')) t.classList.add('hidden');
}, true);
