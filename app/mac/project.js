#!/usr/bin/env node
'use strict';
/* Your own copy of the game, on this Mac. GitHub holds the shared one: the phone app, this app and Claude all work from it.
   The app's Develop menu uses this file. So can a terminal, from the project folder:
     node app/mac/project.js status | check | latest | sync "what changed" | save ["what changed"] | release "what changed" */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFile } = require('child_process'), { sha, NAME } = require('./updates');
const REPO = 'https://github.com/jefw123/Oathwinter.git', PATHS = '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin';
class Trouble extends Error { constructor(kind, msg, more) { super(msg); this.kind = kind; this.more = more || ''; } }
const env = () => ({ ...process.env, PATH: `${process.env.PATH || ''}:${PATHS}`, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GIT_OPTIONAL_LOCKS: '0', LC_ALL: 'C' });
const run = (cmd, a, cwd, ms = 900000) => new Promise((ok, no) => execFile(cmd, a, { cwd, env: env(), maxBuffer: 64 << 20, timeout: ms }, (e, out, err) => e ? no(Object.assign(e, { text: `${out}\n${err}`.trim() })) : ok(String(out).replace(/\s+$/, ''))));

// Apple's own git only works once its Command Line Tools are in
async function hasGit() { if (process.platform === 'darwin') { for (const p of ['/opt/homebrew/bin/git', '/usr/local/bin/git']) if (fs.existsSync(p)) return true; try { await run('/usr/bin/xcode-select', ['-p']); return true; } catch { return false; } } try { await run('git', ['--version']); return true; } catch { return false; } }

class Project {
  constructor(dir, repo = REPO) { this.dir = dir; this.repo = repo; }
  get game() { return path.join(this.dir, 'game'); }
  // One thing at a time: git refuses to do two jobs at once in the same folder
  git(...a) { const r = (this.line || Promise.resolve()).then(() => run('git', a, this.dir)); this.line = r.catch(() => {}); return r.catch(e => { throw e.kind ? e : Object.assign(new Trouble('git', 'Git stopped with an error.', e.text || e.message), { text: e.text || e.message }); }); }
  get there() { return fs.existsSync(path.join(this.dir, 'update.json')) && fs.existsSync(path.join(this.game, 'index.html')); }
  get linked() { return fs.existsSync(path.join(this.dir, '.git')); }
  release() { return JSON.parse(fs.readFileSync(path.join(this.dir, 'update.json'), 'utf8')); }
  async create() {
    if (this.there) return; if (!await hasGit()) throw new Trouble('git', 'This Mac needs Apple\u2019s Command Line Tools first.'); if (fs.existsSync(this.dir) && fs.readdirSync(this.dir).some(f => f !== '.DS_Store')) throw new Trouble('full', `There is already something else in ${this.dir}.`);
    fs.mkdirSync(path.dirname(this.dir), { recursive: true }); try { await run('git', ['clone', '--filter=blob:none', this.repo, this.dir]); } catch (e) { throw this.net(e); } await this.who();
  }
  // A name to sign the work with, if this Mac has none
  async who() { for (const [k, v] of [['user.name', 'Oathwinter'], ['user.email', 'oathwinter@users.noreply.github.com']]) try { await this.git('config', k); } catch { await this.git('config', '--local', k, v); } }
  net(e) { const t = e.text || e.message; if (/could not read Username|Authentication failed|Permission .*denied|terminal prompts disabled|\b403\b|Invalid username/i.test(t)) return new Trouble('login', 'GitHub doesn\u2019t know this Mac yet.', t); if (/Could not resolve host|unable to access|timed out|Failed to connect|network/i.test(t)) return new Trouble('offline', 'GitHub can\u2019t be reached. Check the internet and try again.', t); return new Trouble('git', 'Git stopped with an error.', t); }
  // Every path that isn't as GitHub last had it
  async changed() { const o = await this.git('status', '--porcelain', '-uall', '-z'), r = [], p = o.split('\0').filter(x => x.length > 3); for (let i = 0; i < p.length; i++) { r.push(p[i].slice(3)); if (/^[RC]/.test(p[i])) i++; } return r.filter(f => !f.endsWith('.DS_Store')); }
  async fetch() { try { await this.git('fetch', '--quiet', 'origin', 'main'); } catch (e) { throw this.net(e); } }
  async count(r) { return +await this.git('rev-list', '--count', r); }
  async status(ask) { if (ask) await this.fetch(); const [changed, ahead, behind] = [await this.changed(), await this.count('origin/main..HEAD'), await this.count('HEAD..origin/main')]; return { v: this.release().v, changed, ahead, behind, unreleased: this.unreleased() }; }
  walk() { const r = {}, go = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.')) continue; const f = path.join(d, e.name); if (e.isDirectory()) go(f); else if (e.isFile()) r[path.relative(this.game, f).split(path.sep).join('/')] = f; } }; go(this.game); return r; }
  prints() { const r = {}; for (const [k, f] of Object.entries(this.walk()).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) r[k] = sha(fs.readFileSync(f)); return r; }
  // What the phones don't have yet
  unreleased() { const a = this.release().files, b = this.prints(); return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]); }

  /* Would this start at all? Every script has to read as JavaScript, every file the page names has to be there, and nothing may come from the internet */
  check() {
    const bad = [], files = this.walk(); for (const [k, f] of Object.entries(files)) { if (!NAME.test(k)) bad.push(`${k}: use only letters, digits, dots, dashes and underscores in file names`); if (k.startsWith('js/') && k.endsWith('.js')) { const e = Project.reads(f, k); if (e) bad.push(e); } if (k.endsWith('.json')) try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { bad.push(`${k}: ${e.message}`); } }
    const h = fs.readFileSync(path.join(this.game, 'index.html'), 'utf8'); for (const m of h.matchAll(/<(?:script|link|img)[^>]+?(?:src|href)="([^"#]+)"/g)) { if (/^https?:/.test(m[1])) bad.push(`index.html: loads ${m[1]} from the internet, which the apps refuse`); else if (!/^(data|blob):/.test(m[1]) && !files[m[1].replace(/^\.\//, '').split('?')[0]]) bad.push(`index.html: names ${m[1]}, which isn\u2019t there`); } return bad;
  }
  static reads(f, k = path.basename(f)) { try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: k }); return null; } catch (e) { const n = /:(\d+)/.exec((e.stack || '').split('\n')[0]); return `${k}${n ? `, line ${n[1]}` : ''}: ${e.message}`; } }

  /* Bring in whatever was done somewhere else. Work in progress here is never thrown away: if the same file changed in both places, nothing is touched and it says so */
  async latest() {
    await this.fetch(); const behind = await this.count('HEAD..origin/main'), ahead = await this.count('origin/main..HEAD'), was = this.release().v; if (!behind) return { got: 0, v: was, was };
    const here = new Set(await this.changed()), there = (await this.git('diff', '--name-only', 'HEAD...origin/main')).split('\n').filter(Boolean), both = there.filter(f => here.has(f)); if (both.length) throw new Trouble('both', 'The same files were changed here and somewhere else.', both.join('\n'));
    if (ahead) await this.rebase(); else await this.git('merge', '--ff-only', '--quiet', 'origin/main'); return { got: behind, v: this.release().v, was };
  }
  async rebase() { try { await this.git('rebase', '--quiet', '--autostash', 'origin/main'); } catch (e) { let files = ''; try { files = await this.git('diff', '--name-only', '--diff-filter=U'); } catch { /* none to name */ } try { await this.git('rebase', '--abort'); } catch { /* nothing to undo */ } throw new Trouble('both', 'The same files were changed here and somewhere else.', files || e.text); } }
  async push() { try { await this.git('push', '--quiet', 'origin', 'HEAD:main'); } catch (e) { if (/rejected|fetch first|non-fast-forward/i.test(e.text || '')) throw new Trouble('raced', 'Something newer arrived on GitHub while this was going up. Try again.', e.text); throw this.net(e); } }
  async on() { const b = await this.git('branch', '--show-current'); if (b !== 'main') throw new Trouble('branch', `The project folder is on the branch \u201c${b || 'none'}\u201d. Switch it to main first.`); }
  // Put the work on GitHub without giving it to the phones, so it can be carried on somewhere else
  async save(note) { await this.on(); await this.who(); const n = (await this.changed()).length; if (n) { await this.git('add', '-A'); await this.git('commit', '--quiet', '-m', `Work in progress: ${note || 'from the Mac'}`); } await this.fetch(); if (await this.count('HEAD..origin/main')) await this.rebase(); const up = await this.count('origin/main..HEAD'); if (up) await this.push(); return { files: n, up }; }
  // Give it to everybody: the phones and this app pick it up the next time the game opens
  async ship(notes) {
    notes = String(notes || '').replace(/\s+/g, ' ').trim(); if (!notes) throw new Trouble('notes', 'Say what changed first.'); await this.on(); await this.who(); let bad = this.check(); if (bad.length) throw new Trouble('broken', 'The game wouldn\u2019t start like this, so nothing was sent.', bad.join('\n'));
    if ((await this.changed()).length) { await this.git('add', '-A'); await this.git('commit', '--quiet', '-m', `Work: ${notes}`.slice(0, 400)); } await this.fetch(); if (await this.count('HEAD..origin/main')) { await this.rebase(); bad = this.check(); if (bad.length) throw new Trouble('broken', 'Together with what arrived from GitHub the game wouldn\u2019t start, so nothing was sent.', bad.join('\n')); }
    const un = this.unreleased(); if (!un.length) { if (await this.count('origin/main..HEAD')) { await this.push(); return { v: this.release().v, files: [] }; } throw new Trouble('same', 'The phones already have all of this.'); } const old = this.release(), m = { ...old, v: old.v + 1, notes, at: await this.git('rev-parse', 'HEAD'), files: this.prints() }, back = await this.git('rev-parse', 'HEAD');
    fs.writeFileSync(path.join(this.dir, 'update.json'), JSON.stringify(m, null, 1)); await this.git('add', 'update.json'); await this.git('commit', '--quiet', '-m', `Release version ${m.v}`); try { await this.push(); } catch (e) { if (e.kind === 'raced' || e.kind === 'offline') { await this.git('reset', '--hard', '--quiet', back); } throw e; } return { v: m.v, files: un };
  }
  /* Finished work, wherever it was done: on GitHub, on the phones and in the Mac apps, in one go. If the game itself didn't change (only a note, or the app around it), it goes to GitHub and no new version is made */
  async sync(notes) { if (this.unreleased().length) return { released: await this.ship(notes) }; const r = await this.save(notes); await this.latest(); return { saved: r, v: this.release().v }; }
}
module.exports = { Project, Trouble, hasGit };

if (require.main === module) (async () => {
  const [what, ...rest] = process.argv.slice(2), P = new Project(path.resolve(__dirname, '../..')), say = o => console.log(typeof o === 'string' ? o : JSON.stringify(o, null, 1)), note = rest.join(' ');
  if (what === 'status') say(await P.status(true)); else if (what === 'check') { const b = P.check(); say(b.length ? b.join('\n') : 'ok'); process.exitCode = b.length ? 1 : 0; } else if (what === 'latest') say(await P.latest()); else if (what === 'sync') say(await P.sync(note)); else if (what === 'save') say(await P.save(note)); else if (what === 'release') say(await P.ship(note)); else say('status | check | latest | sync "what changed" | save ["what changed"] | release "what changed"');
})().catch(e => { console.error(e.message + (e.more ? '\n' + e.more : '')); process.exitCode = 1; });
