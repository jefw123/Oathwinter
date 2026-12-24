package game.oathwinter;

import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.*;

/**
 * Two phones on the same Wi-Fi, talking to each other directly. One listens, the other finds it and connects; nothing goes over the internet.
 * They speak WebSocket, so a computer's browser can join as well. What arrives waits in a line until the game asks for it, one event to a line:
 * U where this phone can be reached, F found (address|name), O connected, M a message, X disconnected, E what went wrong.
 */
final class Lan {
    static int PORT = 47811, ASK = 47810; static boolean SELF = false;
    private static final int PORTS = 4, MAX = 6 << 20, QUIET = 12000, BEAT = 3000;
    private static final String GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11", HELLO = "OATHWINTER?1", HERE = "OATHWINTER!1|";

    /** What only the phone itself knows. */
    interface Phone { String name(); void hold(boolean on); void viaWifi(Socket s) throws IOException; void viaWifi(DatagramSocket s) throws IOException; }

    private final Phone phone; private final ArrayDeque<String> out = new ArrayDeque<String>(); private volatile int turn = 0; private volatile Line line; private ServerSocket door; private final List<DatagramSocket> ears = new ArrayList<DatagramSocket>(); private volatile boolean hosting;

    Lan(Phone p) { phone = p; }

    private void tell(int t, String s) { synchronized (out) { if (t == turn) { out.add(s); if (out.size() > 4000) out.poll(); } } }

    /** Everything that has happened since it was last asked, or nothing. */
    String take() { synchronized (out) { if (out.isEmpty()) return ""; StringBuilder b = new StringBuilder(); while (!out.isEmpty()) { if (b.length() > 0) b.append('\n'); b.append(out.poll()); } return b.toString(); } }

    void send(String s) { Line l = line; if (l != null) l.post(s); }

    synchronized void stop() {
        turn++; synchronized (out) { out.clear(); } hosting = false; Line l = line; line = null; if (l != null) l.finish();
        if (door != null) { shut(door); door = null; } for (DatagramSocket s : ears) s.close(); ears.clear(); phone.hold(false);
    }

    /** Open this phone for one other player. */
    synchronized void host() {
        stop(); final int t = turn; hosting = true; phone.hold(true); final String ip = address(); if (ip == null) { tell(t, "Enonet"); return; }
        ServerSocket d = null; int port = 0; for (int i = 0; i < PORTS && d == null; i++) try { d = new ServerSocket(); d.setReuseAddress(true); d.bind(new InetSocketAddress(PORT + i), 16); port = PORT + i; } catch (IOException e) { shut(d); d = null; }
        if (d == null) { tell(t, "Eport"); return; } door = d; final ServerSocket s = d; final int p = port;
        spin("door", new Runnable() { public void run() { while (t == turn) try { final Socket c = s.accept(); spin("guest", new Runnable() { public void run() { greet(c, t); } }); } catch (IOException e) { if (s.isClosed()) return; } } });
        try { final DatagramSocket u = new DatagramSocket(null); u.setReuseAddress(true); u.bind(new InetSocketAddress(ASK)); ears.add(u);
            spin("ear", new Runnable() { public void run() { byte[] b = new byte[256]; while (t == turn) try { DatagramPacket k = new DatagramPacket(b, b.length); u.receive(k); if (new String(b, 0, k.getLength(), "UTF-8").startsWith(HELLO)) { byte[] a = (HERE + p + "|" + clean(phone.name())).getBytes("UTF-8"); u.send(new DatagramPacket(a, a.length, k.getSocketAddress())); } } catch (IOException e) { if (u.isClosed()) return; } } }); } catch (IOException e) { /* they can still be found the slow way, or by the code */ }
        tell(t, "U" + ip + ":" + p);
    }

    /** Someone has knocked: another player, someone looking for a match, or something else entirely. */
    private void greet(Socket c, int t) {
        try {
            c.setSoTimeout(6000); c.setTcpNoDelay(true); InputStream in = new BufferedInputStream(c.getInputStream(), 1 << 16); OutputStream o = c.getOutputStream(); String first = row(in), k = null, from = "";
            for (String h; (h = row(in)).length() > 0; ) { int i = h.indexOf(':'); if (i < 0) continue; String n = h.substring(0, i).trim().toLowerCase(Locale.ROOT), v = h.substring(i + 1).trim(); if (n.equals("sec-websocket-key")) k = v; if (n.equals("origin")) from = v; }
            if (first.startsWith("GET /who")) { byte[] b = (HERE + clean(phone.name())).getBytes("UTF-8"); o.write(("HTTP/1.1 200 OK\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes("US-ASCII")); o.write(b); o.flush(); shut(c); return; }
            boolean web = from.startsWith("http"); Line was = line; boolean busy = was != null && was.lively(); // a website has no business here
            if (k == null || web || busy || t != turn) { o.write(("HTTP/1.1 " + (busy ? "503 Busy" : "403 No") + "\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").getBytes("US-ASCII")); o.flush(); shut(c); return; }
            o.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + answer(k) + "\r\n\r\n").getBytes("US-ASCII")); o.flush();
            synchronized (this) { if (t != turn) { shut(c); return; } if (line != null) line.finish(); line = new Line(c, in, o, false, t); } line.go();
        } catch (Exception e) { shut(c); }
    }

    /** Look for matches nearby: ask the whole network at once, and if nobody answers, try each address in turn. */
    synchronized void find() {
        stop(); final int t = turn; phone.hold(true); if (address() == null) { tell(t, "Enonet"); return; } final Set<String> known = Collections.synchronizedSet(new HashSet<String>());
        for (int w = 0; w < 2; w++) try { final DatagramSocket u = new DatagramSocket(); u.setBroadcast(true); u.setSoTimeout(1000); if (w == 1) phone.viaWifi(u); ears.add(u);
            spin("ask", new Runnable() { public void run() { byte[] b = new byte[256]; long next = 0; while (t == turn && !u.isClosed()) try {
                if (System.currentTimeMillis() > next) { next = System.currentTimeMillis() + 1200; byte[] q = HELLO.getBytes("UTF-8"); for (InetAddress a : everyone()) try { u.send(new DatagramPacket(q, q.length, a, ASK)); } catch (IOException e) { /* not on that network */ } }
                DatagramPacket k = new DatagramPacket(b, b.length); u.receive(k); String s = new String(b, 0, k.getLength(), "UTF-8"); if (s.startsWith(HERE)) { String[] p = s.substring(HERE.length()).split("\\|", 2); int port = Integer.parseInt(p[0]); if (port >= PORT && port < PORT + PORTS) seen(t, known, k.getAddress().getHostAddress() + ":" + port, p.length > 1 ? p[1] : ""); }
            } catch (SocketTimeoutException e) { /* ask again */ } catch (Exception e) { if (u.isClosed()) return; try { Thread.sleep(400); } catch (InterruptedException x) { return; } } } }); } catch (Exception e) { /* no way to shout; try the doors instead */ }
        spin("doors", new Runnable() { public void run() { for (int round = 0; t == turn && round < 40; round++) { nap(round == 0 ? 2500 : 5000); if (t != turn || !known.isEmpty() || line != null) continue; String me = address(); if (me == null) continue; final String net = me.substring(0, me.lastIndexOf('.') + 1); ExecutorService pool = Executors.newFixedThreadPool(28);
            for (int i = 1; i < 255; i++) { final String a = net + i; if (a.equals(me) && !SELF) continue; pool.execute(new Runnable() { public void run() { if (t == turn && known.isEmpty()) knock(t, known, a); } }); } pool.shutdown(); try { pool.awaitTermination(20, TimeUnit.SECONDS); } catch (InterruptedException e) { return; } } } });
    }

    private void knock(int t, Set<String> known, String a) { Socket c = new Socket(); try { c.connect(new InetSocketAddress(a, PORT), 450); c.setSoTimeout(1200); c.getOutputStream().write("GET /who HTTP/1.1\r\nHost: oathwinter\r\n\r\n".getBytes("US-ASCII")); InputStream in = new BufferedInputStream(c.getInputStream()); while (row(in).length() > 0) { /* past the headers */ } byte[] b = new byte[200]; int n = in.read(b); String s = n > 0 ? new String(b, 0, n, "UTF-8") : ""; if (s.startsWith(HERE)) seen(t, known, a + ":" + PORT, s.substring(HERE.length())); } catch (Exception e) { /* nobody there */ } finally { shut(c); } }

    private void seen(int t, Set<String> known, String a, String name) { if (known.add(a)) tell(t, "F" + a + "|" + clean(name)); }

    /** Connect to a match at address:port. */
    synchronized void join(final String where) {
        if (hosting) return; Line l = line; line = null; if (l != null) l.finish(); final int t = turn; phone.hold(true); final int i = where.lastIndexOf(':');
        spin("join", new Runnable() { public void run() { String why = "nobody"; for (int go = 0; go < 2 && t == turn; go++) { Socket c = new Socket(); try {
            if (go == 0) phone.viaWifi(c); c.connect(new InetSocketAddress(where.substring(0, i), Integer.parseInt(where.substring(i + 1))), 3500); c.setTcpNoDelay(true); c.setSoTimeout(6000); byte[] r = new byte[16]; new SecureRandom().nextBytes(r); String key = b64(r); OutputStream o = c.getOutputStream();
            o.write(("GET / HTTP/1.1\r\nHost: " + where + "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: " + key + "\r\n\r\n").getBytes("US-ASCII")); o.flush(); InputStream in = new BufferedInputStream(c.getInputStream(), 1 << 16); String first = row(in), got = ""; for (String h; (h = row(in)).length() > 0; ) if (h.toLowerCase(Locale.ROOT).startsWith("sec-websocket-accept:")) got = h.substring(21).trim();
            if (first.contains(" 503")) { why = "full"; shut(c); break; } if (!first.contains(" 101") || !got.equals(answer(key))) throw new IOException("not a match");
            Line n; synchronized (Lan.this) { if (t != turn) { shut(c); return; } if (line != null) line.finish(); n = line = new Line(c, in, o, true, t); } n.go(); return;
        } catch (Exception e) { shut(c); } } tell(t, "E" + why); } });
    }

    /** One connection: a thread that listens and a thread that speaks. */
    private final class Line {
        final Socket c; final InputStream in; final OutputStream o; final boolean mask; final int t; final LinkedBlockingQueue<byte[]> box = new LinkedBlockingQueue<byte[]>(); final SecureRandom rnd = new SecureRandom(); volatile long last = System.currentTimeMillis(); volatile boolean over;
        Line(Socket c, InputStream in, OutputStream o, boolean mask, int t) { this.c = c; this.in = in; this.o = o; this.mask = mask; this.t = t; }
        boolean lively() { return !over && System.currentTimeMillis() - last < BEAT * 2; }
        void go() { try { c.setSoTimeout(QUIET); } catch (SocketException e) { /* found out soon enough */ } tell(t, "O"); spin("say", new Runnable() { public void run() { speak(); } }); spin("hear", new Runnable() { public void run() { listen(); } }); }
        void post(String s) { try { if (box.size() > 900) { lost(); return; } box.add(frame(1, s.getBytes("UTF-8"))); } catch (IOException e) { /* never */ } }
        void finish() { over = true; box.clear(); box.add(new byte[0]); spin("bye", new Runnable() { public void run() { nap(120); shut(c); } }); }
        void lost() { synchronized (Lan.this) { if (over) return; over = true; if (line == this) line = null; } box.clear(); box.add(new byte[0]); shut(c); tell(t, "X"); }
        void speak() { try { long beat = System.currentTimeMillis(); while (!over) { byte[] b = box.poll(700, TimeUnit.MILLISECONDS); if (b != null && b.length > 0) { do o.write(b); while ((b = box.poll()) != null && b.length > 0); o.flush(); } if (System.currentTimeMillis() - beat > BEAT) { beat = System.currentTimeMillis(); o.write(frame(9, new byte[0])); o.flush(); } } } catch (Exception e) { lost(); } }
        void listen() { try { ByteArrayOutputStream whole = null; while (!over) { int a = in.read(), b = in.read(); if (a < 0 || b < 0) throw new EOFException(); last = System.currentTimeMillis(); int op = a & 15; long n = b & 127; if (n == 126) n = need(in) << 8 | need(in); else if (n == 127) { n = 0; for (int i = 0; i < 8; i++) n = n << 8 | need(in); } if (n < 0 || n > MAX) throw new IOException("too big"); byte[] k = null; if ((b & 128) != 0) { k = new byte[4]; fill(in, k); } byte[] d = new byte[(int) n]; fill(in, d); if (k != null) for (int i = 0; i < d.length; i++) d[i] ^= k[i & 3];
                if (op == 8) throw new EOFException(); if (op == 9) { box.add(frame(10, d)); continue; } if (op == 10) continue; if (op != 0) whole = new ByteArrayOutputStream(d.length + 16); if (whole == null) continue; whole.write(d); if (whole.size() > MAX) throw new IOException("too big"); if ((a & 128) != 0) { tell(t, "M" + new String(whole.toByteArray(), "UTF-8").replace('\n', ' ')); whole = null; } } } catch (Exception e) { lost(); } }
        byte[] frame(int op, byte[] d) { int n = d.length, h = n < 126 ? 2 : n < 65536 ? 4 : 10; byte[] f = new byte[h + (mask ? 4 : 0) + n]; f[0] = (byte) (128 | op); f[1] = (byte) ((mask ? 128 : 0) | (n < 126 ? n : n < 65536 ? 126 : 127)); if (h == 4) { f[2] = (byte) (n >> 8); f[3] = (byte) n; } else if (h == 10) for (int i = 0; i < 4; i++) f[6 + i] = (byte) (n >> 24 - 8 * i); if (mask) { byte[] k = new byte[4]; rnd.nextBytes(k); System.arraycopy(k, 0, f, h, 4); for (int i = 0; i < n; i++) f[h + 4 + i] = (byte) (d[i] ^ k[i & 3]); } else System.arraycopy(d, 0, f, h, n); return f; }
    }

    /** This phone's address on the network it shares: Wi-Fi first, then its own hotspot, then a cable. Never the mobile network. */
    static String address() { String best = null; int bs = 99; try { for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) { if (!n.isUp() || n.isLoopback() || n.isPointToPoint()) continue; String i = n.getName().toLowerCase(Locale.ROOT); if (i.startsWith("rmnet") || i.startsWith("ccmni") || i.startsWith("tun") || i.startsWith("ppp") || i.startsWith("dummy") || i.startsWith("v4-")) continue; int s = i.startsWith("wlan0") ? 1 : i.startsWith("wlan") || i.startsWith("swlan") || i.startsWith("ap") || i.startsWith("softap") ? 2 : i.startsWith("eth") || i.startsWith("en") ? 3 : 5; for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address && !a.isLinkLocalAddress() && !a.isLoopbackAddress() && s < bs) { bs = s; best = a.getHostAddress(); } } } catch (SocketException e) { /* none */ } return best; }

    private static Set<InetAddress> everyone() { Set<InetAddress> r = new LinkedHashSet<InetAddress>(); try { r.add(InetAddress.getByName("255.255.255.255")); for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) if (n.isUp() && !n.isLoopback()) for (InterfaceAddress a : n.getInterfaceAddresses()) if (a.getBroadcast() != null) r.add(a.getBroadcast()); } catch (Exception e) { /* what we have will do */ } return r; }

    private static String clean(String s) { String r = s == null ? "" : s.replaceAll("[\\p{Cntrl}|]", " ").trim(); return r.length() > 40 ? r.substring(0, 40) : r; }
    private static String row(InputStream in) throws IOException { StringBuilder b = new StringBuilder(); for (int c; (c = in.read()) != '\n'; ) { if (c < 0) throw new EOFException(); if (c != '\r') b.append((char) c); if (b.length() > 4096) throw new IOException("too long"); } return b.toString(); }
    private static int need(InputStream in) throws IOException { int c = in.read(); if (c < 0) throw new EOFException(); return c; }
    private static void fill(InputStream in, byte[] b) throws IOException { for (int i = 0, n; i < b.length; i += n) if ((n = in.read(b, i, b.length - i)) < 0) throw new EOFException(); }
    private static String answer(String key) throws Exception { return b64(MessageDigest.getInstance("SHA-1").digest((key + GUID).getBytes("US-ASCII"))); }
    private static final char[] AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".toCharArray();
    private static String b64(byte[] b) { StringBuilder s = new StringBuilder(); for (int i = 0; i < b.length; i += 3) { int v = (b[i] & 255) << 16 | (i + 1 < b.length ? (b[i + 1] & 255) << 8 : 0) | (i + 2 < b.length ? b[i + 2] & 255 : 0); s.append(AB[v >> 18]).append(AB[v >> 12 & 63]).append(i + 1 < b.length ? AB[v >> 6 & 63] : '=').append(i + 2 < b.length ? AB[v & 63] : '='); } return s.toString(); }
    private static void nap(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { /* woken early */ } }
    private static void shut(Closeable c) { if (c != null) try { c.close(); } catch (IOException e) { /* already gone */ } }
    private static void spin(String name, Runnable r) { Thread t = new Thread(r, "lan-" + name); t.setDaemon(true); t.start(); }
}
