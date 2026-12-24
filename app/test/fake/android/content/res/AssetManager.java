package android.content.res;
import java.io.*;
public class AssetManager { public File root; public InputStream open(String p) throws IOException { return new FileInputStream(new File(root, p)); } }
