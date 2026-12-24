package android.content;
import android.content.res.AssetManager; import java.io.*; import java.util.*;
public class Context { public File files; public AssetManager assets = new AssetManager(); static Map<String, Integer> m = new HashMap<String, Integer>();
  public Context getApplicationContext() { return this; } public File getFilesDir() { return files; } public AssetManager getAssets() { return assets; }
  public SharedPreferences getSharedPreferences(String n, int k) { return new SharedPreferences() { public int getInt(String a, int d) { return m.containsKey(a) ? m.get(a) : d; } public Editor edit() { return new Editor() { public Editor putInt(String a, int v) { m.put(a, v); return this; } public boolean commit() { return true; } public void apply() {} }; } }; } }
