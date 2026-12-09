package com.coaxn.hospitallogin;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import androidx.core.graphics.Insets;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;

import java.text.SimpleDateFormat;
import java.util.ArrayDeque;
import java.util.Date;
import java.util.Locale;
import java.util.Queue;

public class MainActivity extends Activity {
    private static final String LOGIN_URL = "https://hospital.coaxn.com/login";
    private static final String SITE_HOST = "hospital.coaxn.com";

    private WebView webView;
    private TextView diagnosticsButton;
    private final Queue<String> diagnostics = new ArrayDeque<>();

    private int dp(float value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private void recordDiagnostic(String message) {
        String timestamp = new SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(new Date());
        synchronized (diagnostics) {
            if (diagnostics.size() >= 100) diagnostics.remove();
            diagnostics.add(timestamp + "  " + message);
        }
        runOnUiThread(() -> {
            if (diagnosticsButton != null) {
                diagnosticsButton.setVisibility(View.VISIBLE);
                diagnosticsButton.setText("App issue · " + diagnostics.size());
            }
        });
    }

    private void showDiagnostics() {
        StringBuilder report = new StringBuilder("Hospital Login diagnostics\n")
                .append("Current page: ").append(webView.getUrl()).append("\n\n");
        synchronized (diagnostics) {
            for (String line : diagnostics) report.append(line).append('\n');
        }
        if (diagnostics.isEmpty()) report.append("No app errors recorded yet.\n");
        new AlertDialog.Builder(this)
                .setTitle("App diagnostics")
                .setMessage(report.toString())
                .setNegativeButton("Close", null)
                .setPositiveButton("Copy", (dialog, which) -> {
                    ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    clipboard.setPrimaryClip(ClipData.newPlainText("Hospital Login diagnostics", report.toString()));
                })
                .show();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);
        // Android 15+ ignores setDecorFitsSystemWindows(true) for apps targeting
        // SDK 35 — edge-to-edge is mandatory there, it can't be opted out of. So
        // instead we go edge-to-edge on purpose and manually pad the root view by
        // the real system bar insets below, which keeps the WebView's content (the
        // page's own header/nav) clear of the status/navigation bars on every
        // Android version.
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().setNavigationBarColor(Color.WHITE);
        if (Build.VERSION.SDK_INT >= 23) {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }
        if (Build.VERSION.SDK_INT >= 26) {
            getWindow().getDecorView().setSystemUiVisibility(
                    getWindow().getDecorView().getSystemUiVisibility() | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        FrameLayout root = new FrameLayout(this);
        webView = new WebView(this);
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        diagnosticsButton = new TextView(this);
        diagnosticsButton.setText("App issue · diagnostics");
        diagnosticsButton.setTextSize(12);
        diagnosticsButton.setTextColor(Color.WHITE);
        diagnosticsButton.setGravity(Gravity.CENTER);
        diagnosticsButton.setPadding(dp(16), dp(10), dp(16), dp(10));
        GradientDrawable pill = new GradientDrawable();
        pill.setColor(Color.rgb(185, 28, 28));
        pill.setCornerRadius(dp(24));
        diagnosticsButton.setBackground(pill);
        diagnosticsButton.setVisibility(View.GONE);
        diagnosticsButton.setOnClickListener(view -> showDiagnostics());
        FrameLayout.LayoutParams diagnosticsParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        diagnosticsParams.bottomMargin = dp(18);
        root.addView(diagnosticsButton, diagnosticsParams);
        setContentView(root);

        ViewCompat.setOnApplyWindowInsetsListener(root, (view, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(false);
        settings.setTextZoom(100);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && SITE_HOST.equals(uri.getHost())) {
                    return false;
                }
                // Off-site links (e.g. a future "forgot password" email link) open in the
                // system browser instead of silently doing nothing.
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {
                    recordDiagnostic("No app could open: " + uri);
                }
                return true;
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    recordDiagnostic("Page load failed (" + error.getErrorCode() + "): " + error.getDescription());
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && response.getStatusCode() >= 400) {
                    recordDiagnostic("Server returned HTTP " + response.getStatusCode() + " for " + request.getUrl());
                }
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    recordDiagnostic("Web error: " + message.message() + " (" + message.sourceId() + ":" + message.lineNumber() + ")");
                }
                return true;
            }
        });
        if (savedInstanceState == null) {
            webView.loadUrl(LOGIN_URL);
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.stopLoading();
            webView.destroy();
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
