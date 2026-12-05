package com.universalband.mall;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.util.Locale;
import java.util.Map;
import java.util.function.Consumer;

public class MainActivity extends BridgeActivity {

    public static final String ACTION_NOTIFICATION_NAVIGATE = "com.universalband.mall.NOTIFICATION_NAVIGATE";

    private ActivityResultLauncher<String[]> permissionLauncher;
    private Consumer<Map<String, Boolean>> pendingPermissionCallback;

    private ActivityResultLauncher<Intent> contactPickerLauncher;
    private Consumer<Intent> pendingContactCallback;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativePermissionsPlugin.class);

        permissionLauncher = registerForActivityResult(
            new ActivityResultContracts.RequestMultiplePermissions(),
            results -> {
                Consumer<Map<String, Boolean>> cb = pendingPermissionCallback;
                pendingPermissionCallback = null;
                if (cb != null) {
                    cb.accept(results);
                }
            }
        );

        contactPickerLauncher = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                Consumer<Intent> cb = pendingContactCallback;
                pendingContactCallback = null;
                if (cb != null) {
                    cb.accept(result != null ? result.getData() : null);
                }
            }
        );

        super.onCreate(savedInstanceState);

        // Strictly block external app deep links (snapscan://, intent://, market://, play.google.com)
        // and keep all https:// SnapScan payment pages inside the in-app WebView
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setWebViewClient(new BridgeWebViewClient(getBridge()) {
                private boolean handlePaymentUrlGuard(WebView view, String rawUrl) {
                    if (rawUrl == null || rawUrl.trim().isEmpty()) {
                        return true;
                    }
                    String lower = rawUrl.trim().toLowerCase(Locale.ROOT);

                    // 1. NEVER allow external app deep links or Play Store redirects
                    if (
                        lower.startsWith("snapscan://") ||
                        lower.startsWith("intent://") ||
                        lower.startsWith("market://") ||
                        lower.contains("play.google.com")
                    ) {
                        return true; // Blocked: stay in WebView
                    }

                    // 2. Only allow https:// (and local capacitor/localhost) inside WebView
                    boolean isHttps = lower.startsWith("https://");
                    boolean isLocal =
                        lower.startsWith("http://localhost") ||
                        lower.startsWith("capacitor://") ||
                        lower.startsWith("about:blank");

                    if (!isHttps && !isLocal) {
                        return true; // Block all other external app schemes
                    }

                    // 3. Force all SnapScan payment pages to stay INSIDE the in-app WebView
                    if (isHttps && lower.contains("snapscan.io")) {
                        view.loadUrl(rawUrl);
                        return true;
                    }

                    return false;
                }

                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request != null ? request.getUrl() : null;
                    String url = uri != null ? uri.toString() : null;
                    if (handlePaymentUrlGuard(view, url)) {
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, request);
                }

                @Override
                @SuppressWarnings("deprecation")
                public boolean shouldOverrideUrlLoading(WebView view, String url) {
                    if (handlePaymentUrlGuard(view, url)) {
                        return true;
                    }
                    return super.shouldOverrideUrlLoading(view, url);
                }
            });
        }

        handleAlarmNavigationIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleAlarmNavigationIntent(intent);
    }

    private void handleAlarmNavigationIntent(Intent intent) {
        if (intent == null) return;
        String navigateTo = intent.getStringExtra("navigate_to");
        if (navigateTo == null || navigateTo.trim().isEmpty()) return;

        String cleanRoute = navigateTo.trim();
        SharedPreferences prefs = getApplicationContext()
            .getSharedPreferences(SmsPaymentReceiver.PREFS_NAME, MODE_PRIVATE);
        prefs.edit().putString("pendingNavigateTo", cleanRoute).apply();

        Intent navIntent = new Intent(ACTION_NOTIFICATION_NAVIGATE);
        navIntent.setPackage(getPackageName());
        navIntent.putExtra("navigate_to", cleanRoute);
        sendBroadcast(navIntent);

        intent.removeExtra("navigate_to");
    }

    public void launchPermissionsRequest(String[] permissions, Consumer<Map<String, Boolean>> callback) {
        if (permissionLauncher == null || permissions == null) {
            if (callback != null) callback.accept(java.util.Collections.emptyMap());
            return;
        }
        pendingPermissionCallback = callback;
        permissionLauncher.launch(permissions);
    }

    public void launchContactPicker(Intent pickIntent, Consumer<Intent> callback) {
        if (contactPickerLauncher == null || pickIntent == null) {
            if (callback != null) callback.accept(null);
            return;
        }
        pendingContactCallback = callback;
        contactPickerLauncher.launch(pickIntent);
    }
}
