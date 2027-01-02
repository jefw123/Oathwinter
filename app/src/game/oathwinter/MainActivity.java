package game.oathwinter;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;
import java.util.*;

/** Oathwinter, filling the screen. The game itself is the web version, played from files kept on the phone. */
public class MainActivity extends Activity {
    // An address set aside for apps to serve their own files from. Nothing on it is ever fetched from the internet.
    private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
    private WebView web; private Updater up; private ClipboardManager clip; private File save; private Lan lan; private Radio radio;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); requestWindowFeature(Window.FEATURE_NO_TITLE); setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        try { WindowManager.LayoutParams p = getWindow().getAttributes(); WindowManager.LayoutParams.class.getField("layoutInDisplayCutoutMode").setInt(p, 1); getWindow().setAttributes(p); } catch (Exception e) { /* older than notches */ }
        clip = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE); save = new File(getFilesDir(), "winter.json");
        up = new Updater(this, new Updater.News() { public void changed() { runOnUiThread(new Runnable() { public void run() { if (web != null) web.evaluateJavascript("window.oathNews&&oathNews()", null); } }); } });
        radio = new Radio(this); lan = new Lan(radio); up.open(); start(); up.check();
        getWindow().getDecorView().setOnSystemUiVisibilityChangeListener(new View.OnSystemUiVisibilityChangeListener() { public void onSystemUiVisibilityChange(int v) { if ((v & View.SYSTEM_UI_FLAG_FULLSCREEN) == 0) whole(); } });
    }

    private void start() {
        lan.stop();
        if (web != null) { ViewGroup g = (ViewGroup) web.getParent(); if (g != null) g.removeView(web); web.destroy(); }
        web = new WebView(this); web.setBackgroundColor(Color.rgb(0x25, 0x14, 0x2d)); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false); web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setGeolocationEnabled(false); s.setTextZoom(100); s.setSupportZoom(false); s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.addJavascriptInterface(new Bridge(), "OathApp"); web.setWebChromeClient(new WebChromeClient()); web.setWebViewClient(new Files());
        setContentView(web); whole(); web.loadUrl(HOME);
    }

    private void whole() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on) whole(); }
    @Override protected void onResume() { super.onResume(); if (web != null) { web.onResume(); web.resumeTimers(); web.evaluateJavascript("window.oathSleep&&oathSleep(false)", null); } whole(); up.checkIfStale(); }
    @Override protected void onPause() { if (web != null) { web.evaluateJavascript("window.oathSleep&&oathSleep(true)", null); web.onPause(); } super.onPause(); }
    @Override protected void onDestroy() { lan.stop(); if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
    @Override public void onBackPressed() { if (web == null) { super.onBackPressed(); return; } web.evaluateJavascript("!!(window.oathBack&&oathBack())", new ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); } }); }

    /** Answers every request the game makes from the files on the phone, and refuses anything else. */
    private final class Files extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            Uri u = q.getUrl(); String scheme = u.getScheme(); if ("blob".equals(scheme) || "data".equals(scheme)) return null; InputStream in = null; String p = "";
            if (HOST.equals(u.getHost()) && u.getPath() != null) { p = u.getPath().substring(1); if (p.length() == 0) p = "index.html"; in = up.file(p); }
            Map<String, String> h = new HashMap<String, String>(); h.put("Cache-Control", "no-store");
            if (in == null) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
            return new WebResourceResponse(type(p), "utf-8", 200, "OK", h, in);
        }
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { Uri u = q.getUrl(); if (HOST.equals(u.getHost())) return false; if ("https".equals(u.getScheme())) go(u); return true; }
        // The phone ran short of memory and closed the page: open it again, from the last save.
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (v == web) { web = null; ViewGroup g = (ViewGroup) v.getParent(); if (g != null) g.removeView(v); v.destroy(); start(); } return true; }
    }

    private void go(Uri u) { try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { /* no browser */ } }

    private static String type(String p) {
        String e = p.substring(p.lastIndexOf('.') + 1); if (e.equals("html")) return "text/html"; if (e.equals("js")) return "text/javascript"; if (e.equals("css")) return "text/css"; if (e.equals("json")) return "application/json"; if (e.equals("png")) return "image/png";
        if (e.equals("webp")) return "image/webp"; if (e.equals("jpg")) return "image/jpeg"; if (e.equals("mp3")) return "audio/mpeg"; if (e.equals("woff2")) return "font/woff2"; if (e.equals("wasm")) return "application/wasm"; return "application/octet-stream";
    }

    /** What the game may ask of the phone. */
    private final class Bridge {
        @JavascriptInterface public synchronized void save(String s) { try { if (s == null || s.length() == 0) save.delete(); else if (s.length() < 8000000) Updater.write(save, s.getBytes("UTF-8")); } catch (IOException e) { /* the page keeps its own copy too */ } }
        @JavascriptInterface public synchronized String load() { try { return save.exists() ? Updater.text(new FileInputStream(save)) : ""; } catch (IOException e) { return ""; } }
        @JavascriptInterface public void copy(String s) { clip.setPrimaryClip(ClipData.newPlainText("Oathwinter", s)); }
        @JavascriptInterface public String paste() { try { ClipData d = clip.getPrimaryClip(); CharSequence t = d == null || d.getItemCount() == 0 ? null : d.getItemAt(0).coerceToText(MainActivity.this); return t == null ? "" : t.toString(); } catch (Exception e) { return ""; } }
        @JavascriptInterface public void ready() { up.ready(); }
        @JavascriptInterface public String info() { try { return new org.json.JSONObject(up.info()).put("phone", radio.name()).toString(); } catch (org.json.JSONException e) { return up.info(); } }
        // Playing with a friend on the same Wi-Fi
        @JavascriptInterface public void netHost() { lan.host(); }
        @JavascriptInterface public void netFind() { lan.find(); }
        @JavascriptInterface public void netJoin(String at) { if (at != null && at.matches("[0-9.]{7,15}:[0-9]{4,5}")) lan.join(at); }
        @JavascriptInterface public void netSend(String s) { if (s != null) lan.send(s); }
        @JavascriptInterface public String netTake() { return lan.take(); }
        @JavascriptInterface public void netStop() { lan.stop(); }
        @JavascriptInterface public void share() { runOnUiThread(new Runnable() { public void run() { try { startActivity(Intent.createChooser(OwnFile.send(MainActivity.this), "Send Oathwinter")); } catch (Exception e) { /* nothing to send it with */ } } }); }
        // Notes about the game, written in it. send: to whatever app the player picks. keep: a copy in the phone's Downloads
        @JavascriptInterface public void send(final String name, String mime, String b64) { if (!OwnFile.fine(name) || b64 == null) return; try { final Intent i = OwnFile.send(MainActivity.this, name, android.util.Base64.decode(b64, 0)); runOnUiThread(new Runnable() { public void run() { try { startActivity(Intent.createChooser(i, "Send your notes")); } catch (Exception e) { /* nothing to send them with */ } } }); } catch (Exception e) { /* no room */ } }
        @JavascriptInterface public String keep(String name, String mime, String b64) {
            if (!OwnFile.fine(name) || b64 == null) return "a name it can't use"; if (android.os.Build.VERSION.SDK_INT < 29) return "this phone is too old for that. Send it instead";
            try { android.content.ContentValues v = new android.content.ContentValues(); v.put("_display_name", name); v.put("mime_type", "text/html"); v.put("relative_path", "Download/"); Uri u = getContentResolver().insert(Uri.parse("content://media/external/downloads"), v); if (u == null) return "the phone wouldn't make the file"; OutputStream o = getContentResolver().openOutputStream(u); try { o.write(android.util.Base64.decode(b64, 0)); } finally { o.close(); } return "ok"; } catch (Exception e) { return String.valueOf(e.getMessage()); }
        }
        @JavascriptInterface public void check() { up.again(); }
        @JavascriptInterface public void restart() { runOnUiThread(new Runnable() { public void run() { up.open(); start(); } }); }
        @JavascriptInterface public void fetchShell() { final String u = up.shell(); if (u != null) runOnUiThread(new Runnable() { public void run() { go(Uri.parse(u)); } }); }
    }
}
