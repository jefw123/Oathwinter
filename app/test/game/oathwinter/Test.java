package game.oathwinter;
import android.content.Context; import java.io.*; import java.net.*; import java.nio.file.*; import java.util.*; import com.sun.net.httpserver.*; import java.security.MessageDigest;
public class Test {
  static Map<String, byte[]> web = new HashMap<String, byte[]>(); static List<String> asked = new ArrayList<String>(); static File tmp; static Context c; static int bad = 0;
  static String sha(byte[] b) throws Exception { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x)); return s.toString(); }
  static String man(int v, int shell, int needs, String at, String... kv) throws Exception { StringBuilder s = new StringBuilder("{\"v\":" + v + ",\"notes\":\"n" + v + "\",\"at\":\"" + at + "\",\"shell\":" + shell + ",\"needs\":" + needs + ",\"files\":{"); for (int i = 0; i < kv.length; i += 2) s.append(i > 0 ? "," : "").append("\"" + kv[i] + "\":\"" + sha(kv[i + 1].getBytes()) + "\""); return s + "}}"; }
  static void put(String p, String t) { web.put(p, t.getBytes()); }
  static void ship(String m, String... kv) throws Exception { File a = c.assets.root; Files.write(new File(a, "update.json").toPath(), m.getBytes()); for (int i = 0; i < kv.length; i += 2) { File f = new File(a, "game/" + kv[i]); f.getParentFile().mkdirs(); Files.write(f.toPath(), kv[i + 1].getBytes()); } }
  static String read(Updater u, String p) throws Exception { InputStream i = u.file(p); return i == null ? null : Updater.text(i); }
  static void ok(String what, boolean x) { System.out.println((x ? "ok   " : "FAIL ") + what); if (!x) bad++; }
  static Updater go(boolean ready) throws Exception { Updater u = new Updater(c, new Updater.News() { public void changed() {} }); u.open(); if (ready) u.ready(); return u; }
  static String check(Updater u) throws Exception { u.check(); for (int i = 0; i < 400; i++) { Thread.sleep(10); String s = u.info(); if (!s.contains("checking") && !s.contains("downloading")) return s; } return "slow " + u.info(); }
  public static void main(String[] z) throws Exception {
    tmp = Files.createTempDirectory("up").toFile(); c = new Context(); c.files = new File(tmp, "files"); c.files.mkdirs(); c.assets.root = new File(tmp, "assets"); c.assets.root.mkdirs();
    HttpServer h = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0); h.createContext("/", new HttpHandler() { public void handle(HttpExchange e) throws IOException { String p = e.getRequestURI().getPath().substring(1); asked.add(p); byte[] b = web.get(p); e.sendResponseHeaders(b == null ? 404 : 200, b == null ? -1 : b.length); if (b != null) e.getResponseBody().write(b); e.close(); } }); h.start();
    Updater.FROM = "http://127.0.0.1:" + h.getAddress().getPort() + "/"; String A = "a".repeat(40), B = "b".repeat(40);
    ship(man(1, 1, 1, A, "index.html", "one", "js/a.js", "a1", "js/b.js", "b1"), "index.html", "one", "js/a.js", "a1", "js/b.js", "b1");
    Updater u = go(true); ok("starts on the shipped copy", "one".equals(read(u, "index.html")) && read(u, "nope") == null); ok("offline is quiet", check(u).contains("offline"));
    put("main/update.json", man(1, 1, 1, A, "index.html", "one", "js/a.js", "a1", "js/b.js", "b1")); ok("same version, nothing to do", check(u).contains("\"state\":\"ok\""));
    put("main/update.json", man(2, 1, 1, B, "index.html", "two", "js/a.js", "a1", "js/c.js", "c2")); put(B + "/game/index.html", "two"); asked.clear();
    ok("a missing file stops it", check(u).contains("offline") && "one".equals(read(u, "index.html"))); put(B + "/game/js/c.js", "wrong"); ok("a damaged file stops it", check(u).contains("offline")); u = go(true); ok("still the old one next time", "one".equals(read(u, "index.html")));
    put(B + "/game/js/c.js", "c2"); asked.clear(); String s = check(u); ok("fetches the new one", s.contains("ready") && s.contains("\"next\":2") && s.contains("n2")); ok("only what changed " + asked, !asked.contains(B + "/game/js/a.js")); ok("still playing the old one until restart", "one".equals(read(u, "index.html")) && read(u, "js/c.js") == null);
    ok("asking again stays ready", check(u).contains("ready")); u = go(true); ok("new one after restart", "two".equals(read(u, "index.html")) && "c2".equals(read(u, "js/c.js")) && "a1".equals(read(u, "js/a.js")) && read(u, "js/b.js") == null && u.info().contains("\"v\":2"));
    String C = "c".repeat(40); put("main/update.json", man(3, 1, 1, C, "index.html", "broken", "js/a.js", "a1")); put(C + "/game/index.html", "broken"); ok("version 3 arrives", check(u).contains("ready")); for (int i = 0; i < 3; i++) { u = go(false); ok("try " + (i + 1) + " of a version that won't start", "broken".equals(read(u, "index.html"))); }
    u = go(true); ok("then back to the shipped copy", "one".equals(read(u, "index.html")) && u.info().contains("bad")); ok("and it isn't fetched again", !check(u).contains("ready"));
    put("main/update.json", man(4, 1, 1, C, "index.html", "four", "../../evil", "x")); put(C + "/game/index.html", "four"); ok("refuses odd names", check(u).contains("offline"));
    put("main/update.json", man(5, 3, 3, C, "index.html", "four")); s = check(u); ok("asks for a new app when one is needed", s.contains("\"shell\":true") && s.contains("\"state\":\"ok\""));
    put("main/update.json", man(6, 1, 1, C, "index.html", "four")); ok("6 arrives", check(u).contains("ready")); ship(man(7, 1, 1, A, "index.html", "seven"), "index.html", "seven"); u = go(true); ok("a newer app wins over an older download", "seven".equals(read(u, "index.html"))); ok("tidied up", new File(c.files, "up/b").list().length == 0);
    h.stop(0); System.out.println(bad == 0 ? "all fine" : bad + " problems"); System.exit(bad);
  }
}
