package game.oathwinter;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.provider.Settings;
import java.io.IOException;
import java.net.DatagramSocket;
import java.net.Socket;

/** The phone's side of playing over Wi-Fi: its name, and keeping the radio awake while a match is on. */
final class Radio implements Lan.Phone {
    private final Context ctx; private WifiManager.WifiLock awake; private WifiManager.MulticastLock ears;
    Radio(Context c) { ctx = c.getApplicationContext(); }

    public String name() { String n = null; try { n = Settings.Global.getString(ctx.getContentResolver(), "device_name"); } catch (Exception e) { /* some phones keep it to themselves */ } return n == null || n.trim().length() == 0 ? Build.MODEL : n.trim(); }

    public synchronized void hold(boolean on) {
        try {
            if (awake == null) { WifiManager w = (WifiManager) ctx.getSystemService(Context.WIFI_SERVICE); awake = w.createWifiLock(Build.VERSION.SDK_INT >= 29 ? 4 : 3, "oathwinter"); awake.setReferenceCounted(false); ears = w.createMulticastLock("oathwinter"); ears.setReferenceCounted(false); }
            if (on) { awake.acquire(); ears.acquire(); } else { if (awake.isHeld()) awake.release(); if (ears.isHeld()) ears.release(); }
        } catch (Exception e) { /* it still works, only less smoothly */ }
    }

    // When the phone prefers its mobile network, this makes sure the match goes over the Wi-Fi.
    private Network wifi() { ConnectivityManager m = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE); for (Network n : m.getAllNetworks()) { NetworkCapabilities c = m.getNetworkCapabilities(n); if (c != null && c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return n; } return null; }
    public void viaWifi(Socket s) throws IOException { try { Network n = wifi(); if (n != null) n.bindSocket(s); } catch (RuntimeException e) { /* as it comes */ } }
    public void viaWifi(DatagramSocket s) throws IOException { try { Network n = wifi(); if (n != null) n.bindSocket(s); } catch (RuntimeException e) { /* as it comes */ } }
}
