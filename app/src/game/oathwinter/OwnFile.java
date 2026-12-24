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

/** Hands the app's own install file to whatever the player sends it with, so a friend can have the game. It offers nothing else, and nobody can write to it. */
public class OwnFile extends ContentProvider {
    private static final String NAME = "Oathwinter.apk", TYPE = "application/vnd.android.package-archive";
    private static final Uri AT = Uri.parse("content://game.oathwinter.own/" + NAME);

    static Intent send(Context c) { Intent i = new Intent(Intent.ACTION_SEND); i.setType(TYPE); i.putExtra(Intent.EXTRA_STREAM, AT); i.putExtra(Intent.EXTRA_SUBJECT, "Oathwinter"); i.setClipData(ClipData.newRawUri(NAME, AT)); i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); return i; }

    private File file() { return new File(getContext().getApplicationInfo().sourceDir); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return TYPE; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { if (!AT.equals(u) || !"r".equals(mode)) throw new FileNotFoundException(); return ParcelFileDescriptor.open(file(), ParcelFileDescriptor.MODE_READ_ONLY); }
    @Override public Cursor query(Uri u, String[] want, String sel, String[] args, String order) {
        String[] cols = want == null ? new String[]{"_display_name", "_size"} : want; Object[] row = new Object[cols.length]; for (int i = 0; i < cols.length; i++) row[i] = "_display_name".equals(cols[i]) ? NAME : "_size".equals(cols[i]) ? (Object) file().length() : null;
        MatrixCursor c = new MatrixCursor(cols, 1); c.addRow(row); return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
