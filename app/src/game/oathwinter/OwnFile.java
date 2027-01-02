package game.oathwinter;

import android.content.ClipData;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.io.FileNotFoundException;

/** Hands over the app's own install file, so a friend can have the game, or a file of notes the player has written about the game, to whatever the player picks to send it with. It offers nothing else, and nobody can write to it. */
public class OwnFile extends ContentProvider {
    private static final String NAME = "Oathwinter.apk", TYPE = "application/vnd.android.package-archive";
    private static final Uri AT = Uri.parse("content://game.oathwinter.own/" + NAME);

    static Intent send(Context c) { Intent i = new Intent(Intent.ACTION_SEND); i.setType(TYPE); i.putExtra(Intent.EXTRA_STREAM, AT); i.putExtra(Intent.EXTRA_SUBJECT, "Oathwinter"); i.setClipData(ClipData.newRawUri(NAME, AT)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); return i; }

    // The notes: one file at a time, in a folder that the phone may empty when it likes
    private static final String NOTES = "content://game.oathwinter.own/notes/";
    static boolean fine(String name) { return name != null && name.matches("[A-Za-z0-9][A-Za-z0-9._-]{0,80}\\.html"); }
    static Intent send(Context c, String name, byte[] b) throws java.io.IOException {
        File d = new File(c.getCacheDir(), "notes"); d.mkdirs(); File[] old = d.listFiles(); if (old != null) for (File f : old) if (!f.getName().equals(name)) f.delete(); Updater.write(new File(d, name), b);
        Uri at = Uri.parse(NOTES + name); Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/html"); i.putExtra(Intent.EXTRA_STREAM, at); i.putExtra(Intent.EXTRA_SUBJECT, "Oathwinter notes"); i.setClipData(ClipData.newRawUri(name, at)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); return i;
    }
    private boolean note(Uri u) { return u != null && u.toString().equals(NOTES + u.getLastPathSegment()) && fine(u.getLastPathSegment()); }
    private File file(Uri u) { return note(u) ? new File(new File(getContext().getCacheDir(), "notes"), u.getLastPathSegment()) : new File(getContext().getApplicationInfo().sourceDir); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return note(u) ? "text/html" : TYPE; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { if (!AT.equals(u) && !note(u) || !"r".equals(mode)) throw new FileNotFoundException(); return ParcelFileDescriptor.open(file(u), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public Cursor query(Uri u, String[] want, String sel, String[] args, String order) {
        String[] cols = want == null ? new String[]{"_display_name", "_size"} : want; Object[] row = new Object[cols.length]; for (int i = 0; i < cols.length; i++) row[i] = "_display_name".equals(cols[i]) ? note(u) ? u.getLastPathSegment() : NAME : "_size".equals(cols[i]) ? (Object) file(u).length() : null;
        MatrixCursor c = new MatrixCursor(cols, 1); c.addRow(row); return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
