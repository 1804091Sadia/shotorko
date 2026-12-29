package com.sadianova.shotorko;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Delivers text or screenshots shared into Shotorko (from SMS, Messenger,
 * WhatsApp, Gallery…) to the web app as a "shared" event.
 *
 * Events are retained until the web app registers its listener, so a share
 * that cold-starts the app is not lost while the page is still loading.
 */
@CapacitorPlugin(name = "ShareIn")
public class ShareInPlugin extends Plugin {

    public void deliver(JSObject data) {
        notifyListeners("shared", data, true);
    }
}
