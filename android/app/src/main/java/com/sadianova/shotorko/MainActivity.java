package com.sadianova.shotorko;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import androidx.activity.EdgeToEdge;
import androidx.core.content.IntentCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginHandle;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

public class MainActivity extends BridgeActivity {

    private static final int MAX_IMAGE_BYTES = 8 * 1024 * 1024;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ShareInPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        handleShareIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleShareIntent(intent);
    }

    private void handleShareIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return;
        String type = intent.getType();
        if (type == null) return;

        JSObject data = new JSObject();
        if (type.startsWith("text/")) {
            CharSequence text = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
            String subject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            StringBuilder sb = new StringBuilder();
            if (subject != null && !subject.isEmpty() && (text == null || !text.toString().contains(subject))) {
                sb.append(subject).append('\n');
            }
            if (text != null) sb.append(text);
            if (sb.length() == 0) return;
            data.put("kind", "text");
            data.put("text", sb.toString());
        } else if (type.startsWith("image/")) {
            Uri uri = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
            if (uri == null) return;
            String dataUrl = readAsDataUrl(uri, type);
            if (dataUrl == null) return;
            data.put("kind", "image");
            data.put("dataUrl", dataUrl);
        } else {
            return;
        }

        // Mark as handled so a configuration change doesn't deliver it twice.
        intent.setAction(Intent.ACTION_MAIN);

        if (getBridge() == null) return;
        PluginHandle handle = getBridge().getPlugin("ShareIn");
        if (handle != null && handle.getInstance() instanceof ShareInPlugin) {
            ((ShareInPlugin) handle.getInstance()).deliver(data);
        }
    }

    private String readAsDataUrl(Uri uri, String mime) {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int total = 0;
            int n;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > MAX_IMAGE_BYTES) return null;
                out.write(buf, 0, n);
            }
            return "data:" + mime + ";base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        }
    }
}
