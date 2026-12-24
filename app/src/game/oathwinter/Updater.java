package game.oathwinter;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.*;
import org.json.JSONObject;

/**
 * Keeps the game files up to date. The app ships with a whole copy of the game. When a newer version is online, only the files that
 * changed are fetched, each is checked against its fingerprint, and the new set is switched to in one go the next time the game starts.
 * If a new version fails to start three times running, the app goes back to the copy it shipped with.
 */
final class Updater {
    static final int SHELL = 3;
    static final String NAME = "1.2";
    static String FROM = "https://raw.githubusercontent.com/jefw123/Oathwinter/";
    private static final String BRANCH = "main";
    private static final long MAX = 40L * 1024 * 1024;

    interface News { void changed(); }

    private static final class Set_ {
        final int v; final JSONObject raw, files;
        Set_(JSONObject o) throws Exception { raw = o; v = o.getInt("v"); files = o.getJSONObject("files"); }
        String hash(String path) { return files.optString(path, null); }
    }

    private final Context ctx; private final File dir, blobs, active, next; private final SharedPreferences prefs; private final News news;
    private volatile Set_ shipped, now; private volatile String state = "ok", notes = "", shellUrl = null, why = ""; private volatile int pct = 0, nextV = 0; private volatile boolean busy = false; private volatile long checked = 0;

    Updater(Context c, News n) {
        ctx = c.getApplicationContext(); news = n; dir = new File(ctx.getFilesDir(), "up"); blobs = new File(dir, "b"); blobs.mkdirs();
        active = new File(dir, "active.json"); next = new File(dir, "next.json"); prefs = ctx.getSharedPreferences("up", 0);
    }

    /** Chooses which version to play. Called before the game is loaded. */
    synchronized void open() {
        try { shipped = new Set_(new JSONObject(text(ctx.getAssets().open("update.json")))); } catch (Exception e) { throw new RuntimeException(e); }
        if (next.exists()) { active.delete(); if (next.renameTo(active)) prefs.edit().putInt("tries", 0).commit(); }
        Set_ a = null; try { if (active.exists()) a = new Set_(new JSONObject(text(new FileInputStream(active)))); } catch (Exception e) { a = null; }
        if (a != null && (a.v <= shipped.v || !whole(a))) a = null;
        state = "ok"; notes = "";
        if (a != null) {
            int t = prefs.getInt("tries", 0) + 1; prefs.edit().putInt("tries", t).commit();
            if (t > 3) { prefs.edit().putInt("bad", a.v).putInt("tries", 0).commit(); a = null; state = "bad"; }
        }
        if (a == null) active.delete();
        now = a; tidy();
    }

    /** Asked for by hand: a version that failed before gets another chance. */
    void again() { prefs.edit().putInt("bad", -1).commit(); check(); }

    void ready() { prefs.edit().putInt("tries", 0).apply(); }

    private boolean whole(Set_ s) {
        for (Iterator<String> i = s.files.keys(); i.hasNext(); ) { String p = i.next(), h = s.hash(p); if (!h.equals(shipped.hash(p)) && !new File(blobs, h).exists()) return false; }
        return true;
    }

    private void tidy() {
        Set<String> keep = new HashSet<String>(); if (now != null) for (Iterator<String> i = now.files.keys(); i.hasNext(); ) keep.add(now.hash(i.next()));
        File[] all = blobs.listFiles(); if (all != null) for (File f : all) if (!keep.contains(f.getName())) f.delete();
    }

    /** One of the game's files, from the newest version that is ready to play. Null if there is no such file. */
    InputStream file(String path) {
        try {
            Set_ s = now; if (s == null) return shipped.hash(path) == null ? null : ctx.getAssets().open("game/" + path);
            String h = s.hash(path); if (h == null) return null; File f = new File(blobs, h);
            return f.exists() ? new FileInputStream(f) : ctx.getAssets().open("game/" + path);
        } catch (IOException e) { return null; }
    }

    String info() {
        try {
            JSONObject o = new JSONObject(); Set_ s = now == null ? shipped : now;
            o.put("v", s.v); o.put("state", state); o.put("pct", pct); o.put("notes", notes); if (nextV > 0) o.put("next", nextV); if (shellUrl != null) o.put("shell", true); o.put("app", SHELL); o.put("name", NAME); if ("offline".equals(state)) o.put("why", why); return o.toString();
        } catch (Exception e) { return "{}"; }
    }

    String shell() { return shellUrl; }

    void checkIfStale() { if (System.currentTimeMillis() - checked > 10 * 60 * 1000L) check(); }

    synchronized void check() {
        if (busy) return; busy = true; checked = System.currentTimeMillis(); if (!"ready".equals(state)) set("checking");
        Thread t = new Thread("updates") { public void run() { try { look(); } catch (Exception e) { why = e instanceof java.net.UnknownHostException ? "no internet" : String.valueOf(e.getMessage()); set(next.exists() ? "ready" : "offline"); checked = 0; } finally { busy = false; } } }; t.setPriority(Thread.MIN_PRIORITY); t.start();
    }

    private void set(String s) { state = s; news.changed(); }

    private void look() throws Exception {
        JSONObject o = new JSONObject(new String(get(FROM + BRANCH + "/update.json?t=" + System.currentTimeMillis() / 60000, 4 << 20), "UTF-8")); Set_ m = new Set_(o), cur = now == null ? shipped : now;
        shellUrl = o.optInt("shell", 1) > SHELL ? "https://github.com/jefw123/Oathwinter/raw/" + BRANCH + "/app/oathwinter.apk" : null;
        if (o.optInt("needs", 1) > SHELL || m.v <= cur.v || m.v == prefs.getInt("bad", -1)) { set("ok"); return; }
        if (next.exists()) try { if (new Set_(new JSONObject(text(new FileInputStream(next)))).v == m.v) { nextV = m.v; notes = o.optString("notes", ""); set("ready"); return; } } catch (Exception e) { next.delete(); }
        String at = o.getString("at"); if (!at.matches("[0-9a-f]{40}")) throw new IOException("bad version");
        List<String> want = new ArrayList<String>(); for (Iterator<String> i = m.files.keys(); i.hasNext(); ) {
            String p = i.next(), h = m.hash(p); if (!p.matches("[A-Za-z0-9_./-]+") || p.contains("..") || !h.matches("[0-9a-f]{64}")) throw new IOException("bad file"); if (!h.equals(shipped.hash(p)) && !new File(blobs, h).exists()) want.add(p); }
        pct = 0; nextV = m.v; set("downloading"); int n = 0;
        for (String p : want) {
            byte[] b = get(FROM + at + "/game/" + p, MAX); String h = m.hash(p); if (!h.equals(hex(MessageDigest.getInstance("SHA-256").digest(b)))) throw new IOException("damaged " + p);
            write(new File(blobs, h), b); int q = ++n * 100 / want.size(); if (q / 10 != pct / 10) { pct = q; news.changed(); } pct = q;
        }
        write(next, o.toString().getBytes("UTF-8")); notes = o.optString("notes", ""); set("ready");
    }

    private static byte[] get(String url, long max) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection(); c.setConnectTimeout(12000); c.setReadTimeout(25000); c.setUseCaches(false); c.setRequestProperty("Cache-Control", "no-cache");
        try { if (c.getResponseCode() != 200) throw new IOException("answer " + c.getResponseCode()); return bytes(c.getInputStream(), max); } finally { c.disconnect(); }
    }

    static byte[] bytes(InputStream in, long max) throws IOException {
        try { ByteArrayOutputStream o = new ByteArrayOutputStream(1 << 16); byte[] b = new byte[1 << 16]; for (int n; (n = in.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > max) throw new IOException("too big"); } return o.toByteArray(); } finally { in.close(); }
    }

    static String text(InputStream in) throws IOException { return new String(bytes(in, MAX), "UTF-8"); }

    /** Written beside the old file and then swapped in, so a flat battery never leaves half a file. */
    static void write(File f, byte[] b) throws IOException {
        File t = new File(f.getPath() + ".part"); FileOutputStream o = new FileOutputStream(t); try { o.write(b); o.getFD().sync(); } finally { o.close(); } if (!t.renameTo(f)) { f.delete(); if (!t.renameTo(f)) throw new IOException("could not keep " + f.getName()); }
    }

    private static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(Character.forDigit(x >> 4 & 15, 16)).append(Character.forDigit(x & 15, 16)); return s.toString(); }
}
