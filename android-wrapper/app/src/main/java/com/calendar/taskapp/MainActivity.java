package com.calendar.taskapp;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.text.TextUtils;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.net.URLConnection;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final int REQUEST_POST_NOTIFICATIONS = 1001;
    private WebView webView;
    private boolean webViewReady = false;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        handleLaunchIntent(getIntent());

        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(true);
        webView.getSettings().setAllowContentAccess(true);
        webView.addJavascriptInterface(new CalendarNativeBridge(), "CalendarNative");
        webView.setWebViewClient(new LocalAssetWebViewClient());

        setContentView(webView);
        webView.loadUrl("https://" + APP_HOST + "/");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleLaunchIntent(intent);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void handleLaunchIntent(Intent intent) {
        if (intent == null) {
            return;
        }

        String payload = intent.getStringExtra("launch_payload");
        if (payload == null || payload.isEmpty()) {
            return;
        }

        NativePayloadStore.saveLaunchPayload(this, payload);
        dispatchStoredLaunchPayload();
    }

    private final class LocalAssetWebViewClient extends WebViewClient {
        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            webViewReady = true;
            dispatchStoredLaunchPayload();
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return openAssetResponse(request.getUrl());
        }
    }

    private void dispatchStoredLaunchPayload() {
        if (webView == null || !webViewReady) {
            return;
        }

        String payload = NativePayloadStore.getLaunchPayload(this);
        if (payload == null || payload.isEmpty()) {
            return;
        }

        String script = "window.dispatchEvent(new CustomEvent('calendar-native-launch-payload', { detail: "
                + JSONObject.quote(payload)
                + " }));";
        webView.post(() -> {
            if (webView != null) {
                webView.evaluateJavascript(script, null);
            }
        });
    }

    private WebResourceResponse openAssetResponse(Uri uri) {
        if (uri == null || !APP_HOST.equals(uri.getHost())) {
            return null;
        }

        String path = uri.getPath();
        if (path == null || path.isEmpty() || "/".equals(path)) {
            path = "/index.html";
        }

        String assetPath = path.startsWith("/") ? path.substring(1) : path;
        try {
            AssetManager assetManager = getAssets();
            InputStream inputStream = assetManager.open(assetPath);
            return new WebResourceResponse(resolveMimeType(assetPath), "UTF-8", inputStream);
        } catch (IOException ignored) {
            return null;
        }
    }

    private String resolveMimeType(String assetPath) {
        String mimeType = URLConnection.guessContentTypeFromName(assetPath);
        if (mimeType != null) {
            return mimeType;
        }
        if (assetPath.endsWith(".js")) {
            return "application/javascript";
        }
        if (assetPath.endsWith(".css")) {
            return "text/css";
        }
        if (assetPath.endsWith(".json")) {
            return "application/json";
        }
        if (assetPath.endsWith(".svg")) {
            return "image/svg+xml";
        }
        if (assetPath.endsWith(".wasm")) {
            return "application/wasm";
        }
        if (assetPath.endsWith(".woff")) {
            return "font/woff";
        }
        if (assetPath.endsWith(".woff2")) {
            return "font/woff2";
        }
        if (assetPath.endsWith(".ttf")) {
            return "font/ttf";
        }
        if (assetPath.endsWith(".ico")) {
            return "image/x-icon";
        }
        return "text/plain";
    }

    private final class CalendarNativeBridge {
        @JavascriptInterface
        public String getLaunchPayload() {
            return NativePayloadStore.getLaunchPayload(MainActivity.this);
        }

        @JavascriptInterface
        public void clearLaunchPayload() {
            NativePayloadStore.clearLaunchPayload(MainActivity.this);
        }

        @JavascriptInterface
        public boolean scheduleLedgerReminder(String payloadJson) {
            try {
                JSONObject payload = new JSONObject(payloadJson);
                String draftId = payload.optString("draftId", "");
                long remindAt = payload.optLong("remindAt", 0);
                double amount = payload.optDouble("amount", 0);
                if (draftId.isEmpty() || remindAt <= 0 || amount <= 0) {
                    return false;
                }

                PendingIntent pendingIntent = buildReminderPendingIntent(draftId, amount);
                AlarmManager alarmManager = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
                if (alarmManager == null) {
                    return false;
                }

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, remindAt, pendingIntent);
                } else {
                    alarmManager.setExact(AlarmManager.RTC_WAKEUP, remindAt, pendingIntent);
                }
                return true;
            } catch (JSONException error) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean cancelLedgerReminder(String draftId) {
            if (draftId == null || draftId.isEmpty()) {
                return false;
            }

            AlarmManager alarmManager = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) {
                return false;
            }

            PendingIntent pendingIntent = buildReminderPendingIntent(draftId, 0);
            alarmManager.cancel(pendingIntent);
            pendingIntent.cancel();
            return true;
        }

        @JavascriptInterface
        public String getPermissionStatus() {
            try {
                JSONObject payload = new JSONObject();
                payload.put("notificationsEnabled", isNotificationPermissionEnabled());
                payload.put("notificationAccessEnabled", isNotificationListenerEnabled());
                payload.put("exactAlarmEnabled", isExactAlarmEnabled());
                payload.put("canRequestExactAlarm", Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !isExactAlarmEnabled());
                return payload.toString();
            } catch (JSONException error) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            if (Build.VERSION.SDK_INT < 33) {
                return;
            }

            if (checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
                return;
            }

            requestPermissions(new String[] { android.Manifest.permission.POST_NOTIFICATIONS }, REQUEST_POST_NOTIFICATIONS);
        }

        @JavascriptInterface
        public void openNotificationAccessSettings() {
            Intent intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        }

        @JavascriptInterface
        public void openNotificationSettings() {
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                intent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                        .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
            } else {
                intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
                        .setData(Uri.parse("package:" + getPackageName()));
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        }

        @JavascriptInterface
        public void openExactAlarmSettings() {
            Intent intent;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM)
                        .setData(Uri.parse("package:" + getPackageName()));
            } else {
                intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)
                        .setData(Uri.parse("package:" + getPackageName()));
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        }

        @JavascriptInterface
        public void openExternalUrl(String url) {
            if (url == null || url.trim().isEmpty()) {
                return;
            }

            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        }

        private PendingIntent buildReminderPendingIntent(String draftId, double amount) {
            Intent intent = new Intent(MainActivity.this, LedgerReminderReceiver.class);
            intent.setAction("com.calendar.taskapp.REMIND_LEDGER");
            intent.putExtra("draft_id", draftId);
            intent.putExtra("amount", amount);
            return PendingIntent.getBroadcast(
                    MainActivity.this,
                    draftId.hashCode(),
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
        }

        private boolean isNotificationPermissionEnabled() {
            NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            boolean baseEnabled = manager != null && manager.areNotificationsEnabled();
            if (Build.VERSION.SDK_INT >= 33) {
                return baseEnabled
                        && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            }
            return baseEnabled;
        }

        private boolean isNotificationListenerEnabled() {
            String enabledListeners = Settings.Secure.getString(
                    getContentResolver(),
                    "enabled_notification_listeners"
            );
            if (TextUtils.isEmpty(enabledListeners)) {
                return false;
            }

            String packageName = getPackageName();
            for (String componentName : enabledListeners.split(":")) {
                if (componentName.contains(packageName)) {
                    return true;
                }
            }
            return false;
        }

        private boolean isExactAlarmEnabled() {
            AlarmManager alarmManager = (AlarmManager) getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) {
                return false;
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                return alarmManager.canScheduleExactAlarms();
            }
            return true;
        }
    }
}
