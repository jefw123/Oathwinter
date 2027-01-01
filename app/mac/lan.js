'use strict';
/* Two players on the same Wi-Fi, talking to each other directly. One listens, the other finds it and connects; nothing goes over the
   internet. It speaks exactly what the phones speak (see Lan.java), so a Mac and a phone can play each other. What arrives waits in a line
   until the game asks for it: U where this Mac can be reached, F found (address|name), O connected, M a message, X disconnected, E trouble. */
const http = require('http'), net = require('net'), os = require('os'), dgram = require('dgram'), { WebSocket, WebSocketServer } = require('ws');
const PORT = +process.env.OATH_PORT || 47811, ASK = +process.env.OATH_ASK || 47810, PORTS = 4, MAX = 6 << 20, QUIET = 12000, BEAT = 3000, HELLO = 'OATHWINTER?1', HERE = 'OATHWINTER!1|';
const clean = s => String(s || '').replace(/[\x00-\x1f\x7f|]/g, ' ').trim().slice(0, 40), private_ = a => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a);
const mine = () => Object.entries(os.networkInterfaces()).flatMap(([n, l]) => (l || []).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => ({ n, ...a }))).sort((a, b) => rank(a) - rank(b)), rank = a => (/^en0$/.test(a.n) ? 0 : /^(en|eth|wl)/.test(a.n) ? 1 : /^bridge1/.test(a.n) ? 2 : 6) + (private_(a.address) ? 0 : 5);
const broad = a => { const i = a.address.split('.').map(Number), m = a.netmask.split('.').map(Number); return i.map((v, k) => v & m[k] | ~m[k] & 255).join('.'); };

class Lan {
  constructor(name) { this.name = name; this.q = []; this.turn = 0; this.line = null; this.bits = []; this.hosting = false; }
  tell(t, s) { if (t === this.turn) { this.q.push(s); if (this.q.length > 4000) this.q.shift(); } }
  take() { const r = this.q.join('\n'); this.q.length = 0; return r; }
  send(s) { const w = this.line; if (w && w.readyState === 1) { if (w.bufferedAmount > 32 << 20) w.terminate(); else w.send(s); } }
  stop() { this.turn++; this.q.length = 0; this.hosting = false; const w = this.line; this.line = null; if (w) { w.gone = true; try { w.close(); } catch { /* already */ } setTimeout(() => w.terminate(), 200); } for (const b of this.bits) try { b(); } catch { /* already */ } this.bits = []; }
  // One connection, and a pulse every few seconds so that a lost one is noticed
  go(w, t) { this.line = w; w.last = Date.now(); this.tell(t, 'O'); const beat = setInterval(() => { if (Date.now() - w.last > QUIET) return w.terminate(); try { w.ping(); } catch { /* closing */ } }, BEAT), alive = () => { w.last = Date.now(); };
    w.on('ping', alive); w.on('pong', alive); w.on('message', d => { alive(); this.tell(t, 'M' + d.toString('utf8').replace(/\n/g, ' ')); }); w.on('error', () => {}); w.on('close', () => { clearInterval(beat); if (w.gone) return; if (this.line === w) this.line = null; this.tell(t, 'X'); }); }
  async host() {
    this.stop(); const t = this.turn, me = mine()[0]; this.hosting = true; if (!me) return this.tell(t, 'Enonet');
    const wss = new WebSocketServer({ noServer: true, maxPayload: MAX, perMessageDeflate: false }), s = http.createServer((q, r) => { if (q.url.startsWith('/who')) { const b = Buffer.from(HERE + clean(this.name)); r.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': b.length, Connection: 'close' }); r.end(b); } else { r.writeHead(403, { Connection: 'close' }); r.end(); } });
    s.on('upgrade', (q, c, head) => { const no = w => { c.end(`HTTP/1.1 ${w}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n`); }, was = this.line; if (String(q.headers.origin || '').startsWith('http')) return no('403 No'); // a website has no business here
      if (t !== this.turn) return no('403 No'); if (was && was.readyState === 1 && Date.now() - was.last < BEAT * 2) return no('503 Busy'); if (was) { was.gone = true; was.terminate(); } wss.handleUpgrade(q, c, head, w => this.go(w, t)); });
    let port = 0; for (let i = 0; i < PORTS && !port; i++) port = await new Promise(ok => { const bad = () => ok(0); s.once('error', bad); s.listen(PORT + i, '0.0.0.0', () => { s.off('error', bad); ok(PORT + i); }); });
    if (t !== this.turn) return s.close(); if (!port) return this.tell(t, 'Eport'); s.on('error', () => {}); this.bits.push(() => { s.close(); s.closeAllConnections && s.closeAllConnections(); });
    const u = dgram.createSocket({ type: 'udp4', reuseAddr: true }); u.on('error', () => { /* they can still be found the slow way, or by the code */ }); u.on('message', (m, from) => { if (m.toString('utf8').startsWith(HELLO)) u.send(HERE + port + '|' + clean(this.name), from.port, from.address, () => {}); }); u.bind(ASK); this.bits.push(() => u.close());
    this.tell(t, `U${me.address}:${port}`);
  }
  // Ask the whole network at once, and if nobody answers, try each address in turn
  find() {
    this.stop(); const t = this.turn, me = mine()[0]; if (!me) return this.tell(t, 'Enonet'); const known = new Set(), seen = (a, n) => { if (!known.has(a)) { known.add(a); this.tell(t, `F${a}|${clean(n)}`); } };
    const u = dgram.createSocket('udp4'); u.on('error', () => {}); u.on('message', (m, from) => { const s = m.toString('utf8'); if (!s.startsWith(HERE)) return; const [p, ...n] = s.slice(HERE.length).split('|'), port = +p; if (port >= PORT && port < PORT + PORTS) seen(`${from.address}:${port}`, n.join(' ')); });
    u.bind(0, () => { try { u.setBroadcast(true); } catch { return; } const ask = () => { for (const a of new Set(['255.255.255.255', ...mine().map(broad)])) u.send(HELLO, ASK, a, () => {}); }; ask(); const k = setInterval(ask, 1200); this.bits.push(() => clearInterval(k)); }); this.bits.push(() => u.close());
    let round = 0, timer = null; const sweep = async () => { if (t !== this.turn || round++ > 40) return; if (!known.size && !this.line) { const base = me.address.replace(/\d+$/, ''), all = Array.from({ length: 254 }, (_, i) => base + (i + 1)).filter(a => a !== me.address); await Promise.all(Array.from({ length: 28 }, async () => { for (let a; (a = all.pop()) && t === this.turn && !known.size; ) await this.knock(a, seen); })); } timer = setTimeout(sweep, 5000); }; timer = setTimeout(sweep, 2500); this.bits.push(() => clearTimeout(timer));
  }
  knock(a, seen) { return new Promise(ok => { const c = net.connect({ host: a, port: PORT }), end = () => { clearTimeout(k); c.destroy(); ok(); }; let b = ''; let k = setTimeout(end, 450); c.on('connect', () => { clearTimeout(k); k = setTimeout(end, 1200); c.write('GET /who HTTP/1.1\r\nHost: oathwinter\r\n\r\n'); }); c.on('data', d => { b += d.toString('utf8'); const i = b.indexOf(HERE); if (i > 0 && b.length < 4096) seen(`${a}:${PORT}`, b.slice(i + HERE.length)); if (i > 0 || b.length > 4096) end(); }); c.on('error', end); c.on('close', end); }); }
  join(at) {
    if (this.hosting || !/^[0-9.]{7,15}:[0-9]{4,5}$/.test(at || '')) return; const old = this.line; this.line = null; if (old) { old.gone = true; old.terminate(); } const t = this.turn; let tries = 0;
    const go = () => { let why = 'nobody', up = false; const w = new WebSocket(`ws://${at}/`, { handshakeTimeout: 6000, maxPayload: MAX, perMessageDeflate: false }); w.on('unexpected-response', (q, r) => { if (r.statusCode === 503) why = 'full'; w.gone = true; q.destroy(); fail(); }); let done = false; const fail = () => { if (done || up) return; done = true; if (t !== this.turn) return; if (why === 'full' || ++tries > 1) this.tell(t, 'E' + why); else go(); }; w.on('error', fail); w.on('open', () => { up = true; if (t !== this.turn) { w.gone = true; return w.close(); } this.go(w, t); }); }; go();
  }
}
module.exports = { Lan };
