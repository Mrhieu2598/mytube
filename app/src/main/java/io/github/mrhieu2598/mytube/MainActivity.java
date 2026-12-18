package io.github.mrhieu2598.mytube;

import android.app.Activity;
import android.app.PictureInPictureParams;
import android.content.Intent;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Rational;
import android.view.View;
import android.webkit.*;
import android.widget.FrameLayout;

public class MainActivity extends Activity {
    static final String HOME = "https://mrhieu2598.github.io/mytube/";
    WebView web; FrameLayout root; View full; WebChromeClient.CustomViewCallback fullCb;
    volatile boolean playing = false;

    public class Bridge {
        @JavascriptInterface public void setPlaying(boolean p) { playing = p; }
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF0F0F10);
        getWindow().setNavigationBarColor(0xFF0F0F10);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xFF0F0F10);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0F0F10);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Bridge(), "MyTubeApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(HOME)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View v, CustomViewCallback cb) {
                full = v; fullCb = cb;
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.GONE);
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }
            @Override public void onHideCustomView() {
                if (full == null) return;
                root.removeView(full); full = null;
                web.setVisibility(View.VISIBLE);
                getWindow().getDecorView().setSystemUiVisibility(0);
                if (fullCb != null) fullCb.onCustomViewHidden();
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(HOME);
    }

    // Floating window: the video stays visible in a small window when leaving the app.
    @Override protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (playing && Build.VERSION.SDK_INT >= 26) {
            try {
                enterPictureInPictureMode(new PictureInPictureParams.Builder()
                    .setAspectRatio(new Rational(16, 9)).build());
            } catch (Exception ignored) {}
        }
    }

    @Override public void onPictureInPictureModeChanged(boolean inPip, Configuration c) {
        super.onPictureInPictureModeChanged(inPip, c);
        web.evaluateJavascript("document.body.classList.toggle('pip'," + inPip + ")", null);
    }

    // When the app is no longer visible (screen off, other app, PiP closed), pause the video.
    @Override protected void onStop() {
        super.onStop();
        web.evaluateJavascript("window.mtPause&&mtPause()", null);
        web.onPause();
    }
    @Override protected void onStart() { super.onStart(); web.onResume(); }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override public void onBackPressed() {
        if (full != null) { web.getWebChromeClient().onHideCustomView(); return; }
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
