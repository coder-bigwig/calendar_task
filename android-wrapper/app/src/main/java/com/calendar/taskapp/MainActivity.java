package com.calendar.taskapp;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.net.URLConnection;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private WebView webView;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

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

    private final class LocalAssetWebViewClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return openAssetResponse(request.getUrl());
        }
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
        public void openExternalUrl(String url) {
            if (url == null || url.trim().isEmpty()) {
                return;
            }

            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        }
    }
}
