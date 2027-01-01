'use strict';
/* Keeps the game files up to date, the same way the phone does. The app ships with a whole copy of the game. When a newer version is
   online, only the files that changed are fetched, each is checked against its fingerprint, and the new set is switched to in one go the
   next time the game starts. If a new version fails to start three times running, the app goes back to the copy it shipped with. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SHELL = 4, FROM = 'https://raw.githubusercontent.com/jefw123/Oathwinter/', BRANCH = 'main', HEX = /^[0-9a-f]{64}$/, NAME = /^[A-Za-z0-9_./-]+$/;
const sha = b => crypto.createHash('sha256').update(b).digest('hex'), read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
// Written beside the old file and then swapped in, so a flat battery never leaves half a file
const write = (f, b) => { const t = f + '.part', h = fs.openSync(t, 'w'); try { fs.writeSync(h, b); fs.fsyncSync(h); } finally { fs.closeSync(h); } fs.renameSync(t, f); };

class Updates {
  constructor(shippedDir, dir, news, get = (u, o) => fetch(u, o)) { Object.assign(this, { home: shippedDir, dir, news, get, blobs: path.join(dir, 'b'), active: path.join(dir, 'active.json'), next: path.join(dir, 'next.json'), marks: path.join(dir, 'marks.json'), state: 'ok', pct: 0, notes: '', nextV: 0, why: '', busy: false, checked: 0, now: null }); fs.mkdirSync(this.blobs, { recursive: true }); this.shipped = read(path.join(shippedDir, 'update.json')); }
  mark(o) { const m = { ...(read(this.marks) || {}), ...o }; write(this.marks, JSON.stringify(m)); return m; }
  blob(h) { return path.join(this.blobs, h); }
  whole(s) { return s && s.files && Object.entries(s.files).every(([p, h]) => HEX.test(h) && (this.shipped.files[p] === h || fs.existsSync(this.blob(h)))); }
  // Which version to play. Called before the game is loaded
  open() {
    if (fs.existsSync(this.next)) { fs.renameSync(this.next, this.active); this.mark({ tries: 0 }); }
    let a = read(this.active); if (!a || a.v <= this.shipped.v || !this.whole(a)) a = null; this.state = 'ok'; this.notes = '';
    if (a) { const t = ((read(this.marks) || {}).tries || 0) + 1; this.mark({ tries: t }); if (t > 3) { this.mark({ bad: a.v, tries: 0 }); a = null; this.state = 'bad'; } }
    if (!a) fs.rmSync(this.active, { force: true }); this.now = a;
    const keep = new Set(a ? Object.values(a.files) : []); for (const f of fs.readdirSync(this.blobs)) if (!keep.has(f)) fs.rmSync(this.blob(f), { force: true });
  }
  ready() { this.mark({ tries: 0 }); }
  get cur() { return this.now || this.shipped; }
  file(p) { const h = this.cur.files[p]; if (!h || p.includes('..')) return null; const f = this.blob(h); return fs.existsSync(f) ? f : path.join(this.home, 'game', p); }
  info() { return { v: this.cur.v, state: this.state, pct: this.pct, notes: this.notes, next: this.nextV || undefined, app: SHELL, why: this.state === 'offline' ? this.why : undefined }; }
  set(s) { this.state = s; this.news(); }
  again() { this.mark({ bad: -1 }); return this.check(); }
  stale() { if (Date.now() - this.checked > 600000) this.check(); }
  async check() {
    if (this.busy) return; this.busy = true; this.checked = Date.now(); if (this.state !== 'ready') this.set('checking');
    try { await this.look(); } catch (e) { this.why = /fetch|network|ENOTFOUND|ERR_/i.test(e.message) ? 'no internet' : e.message; this.checked = 0; this.set(fs.existsSync(this.next) ? 'ready' : 'offline'); } finally { this.busy = false; }
  }
  async take(u, max) { const r = await this.get(u, { cache: 'no-store', signal: AbortSignal.timeout(60000) }); if (!r.ok) throw Error(`answer ${r.status}`); const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw Error('too big'); return b; }
  async look() {
    const m = JSON.parse((await this.take(`${FROM}${BRANCH}/update.json?t=${Math.floor(Date.now() / 60000)}`, 4 << 20)).toString('utf8'));
    if ((m.needs || 1) > SHELL || !(m.v > this.cur.v) || m.v === (read(this.marks) || {}).bad) return this.set('ok');
    const n = read(this.next); this.nextV = m.v; this.notes = m.notes || ''; if (n && n.v === m.v) return this.set('ready');
    if (!/^[0-9a-f]{40}$/.test(m.at)) throw Error('bad version'); const want = [];
    for (const [p, h] of Object.entries(m.files)) { if (!NAME.test(p) || p.includes('..') || !HEX.test(h)) throw Error('bad file'); if (this.shipped.files[p] !== h && !fs.existsSync(this.blob(h))) want.push([p, h]); }
    this.pct = 0; this.set('downloading'); let i = 0;
    for (const [p, h] of want) { const b = await this.take(`${FROM}${m.at}/game/${p}`, 40 << 20); if (sha(b) !== h) throw Error(`damaged ${p}`); write(this.blob(h), b); const q = Math.floor(++i * 100 / want.length), say = (q / 10 | 0) !== (this.pct / 10 | 0); this.pct = q; if (say) this.news(); }
    write(this.next, JSON.stringify(m)); this.set('ready');
  }
}
module.exports = { Updates, write, read, sha, NAME };
