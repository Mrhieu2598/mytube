package io.github.mrhieu2598.mytube;

import android.app.Activity;
import android.app.PictureInPictureParams;
import android.app.PendingIntent;
import android.app.RemoteAction;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.graphics.drawable.Icon;
import android.media.AudioManager;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import java.util.Collections;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.RecognitionListener;
import android.speech.SpeechRecognizer;
import android.os.Handler;
import android.os.Looper;
import android.Manifest;
import android.content.pm.PackageManager;
import java.util.ArrayList;
import android.util.Rational;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.FrameLayout;
import org.json.JSONObject;

public class MainActivity extends Activity {
    static final String HOME = "https://mrhieu2598.github.io/mytube/";
    WebView web; FrameLayout root; View full; WebChromeClient.CustomViewCallback fullCb;
    volatile boolean playing = false;
    boolean appFs = false;
    volatile float vl, vt, vw, vh;
    boolean tracking = false, dragging = false; float x0, y0;
    String pendingJs = null; boolean pageReady = false;

    public class Bridge {
        @JavascriptInterface public void setPlaying(boolean p) { playing = p; runOnUiThread(() -> {
            updatePip();
            // keep the screen on while a video plays, so the phone doesn't lock mid-video
            if (p) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }); }
        @JavascriptInterface public void setFullscreen(final boolean on) { runOnUiThread(() -> applyFullscreen(on)); }
        // Where the video is on screen (CSS pixels); width 0 = no big video showing.
        @JavascriptInterface public void voiceSearch() { runOnUiThread(() -> startVoice()); }
        @JavascriptInterface public void voiceDialog() { runOnUiThread(() -> { if (sr != null) sr.cancel(); startVoiceDialog(); }); }
        @JavascriptInterface public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; } }
        @JavascriptInterface public void setNotify(final String json) { runOnUiThread(() -> {
            try { if (new JSONObject(json).optBoolean("on") && Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 44); } catch (Exception ignored) {}
            NotifyJob.configure(MainActivity.this, json); }); }
        @JavascriptInterface public void shareText(final String name, final String text) { runOnUiThread(() -> {
            try {
                java.io.File dir = new java.io.File(getCacheDir(), "share"); dir.mkdirs();
                java.io.File f = new java.io.File(dir, name);
                try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(text.getBytes("UTF-8")); }
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain")
                    .putExtra(Intent.EXTRA_SUBJECT, name).putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, "Lưu bản sao lưu MyTube"));
            } catch (Exception e) { js("toast('Không chia sẻ được')"); } }); }
        @JavascriptInterface public void voiceStop() { runOnUiThread(() -> { if (sr != null) sr.stopListening(); }); }
        @JavascriptInterface public void setVideoRect(float l, float t, float w, float h) { vl = l; vt = t; vw = w; vh = h; }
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
        // fixed 100% scale: no zoom, so leaving the floating window never leaves the page enlarged
        s.setSupportZoom(false); s.setBuiltInZoomControls(false); s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true); s.setLoadWithOverviewMode(false); s.setTextZoom(100);
        web.setInitialScale(0);
        web.addJavascriptInterface(new Bridge(), "MyTubeApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(HOME)) return false;
                // YouTube links (e.g. "Watch on YouTube" in the player) open inside MyTube
                String vid = youtubeId(u);
                if (vid != null) {
                    String sh = u.getPath() != null && u.getPath().startsWith("/shorts/") ? "shorts" : "watch";
                    v.evaluateJavascript("(function(){var h='#" + sh + "/" + vid + "';if(location.hash.split('?')[0]!==h)location.hash=h;})()", null);
                    return true;
                }
                String host = u.getHost() == null ? "" : u.getHost();
                if (host.endsWith("youtube.com") && !host.startsWith("accounts")) return true; // other YouTube pages: stay in the app
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
            @Override public void onPageFinished(WebView v, String url) {
                pageReady = true;
                if (pendingJs != null) { v.evaluateJavascript(pendingJs, null); pendingJs = null; }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View v, CustomViewCallback cb) {
                full = v; fullCb = cb;
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.GONE);
                immersive(true);
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            }
            @Override public void onHideCustomView() {
                if (full == null) return;
                root.removeView(full); full = null;
                web.setVisibility(View.VISIBLE);
                if (!appFs) { immersive(false); setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED); }
                if (fullCb != null) fullCb.onCustomViewHidden();
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(HOME + "?t=" + System.currentTimeMillis()); // always fetch the newest page
        handleIntent(getIntent());
        IntentFilter f = new IntentFilter(ACTION_PIP);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(pipReceiver, f, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(pipReceiver, f);
    }

    // ---- floating window (picture-in-picture) with a play/pause button ----
    static final String ACTION_PIP = "io.github.mrhieu2598.mytube.PIP_TOGGLE";
    final BroadcastReceiver pipReceiver = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) { pipToggle(); }
    };
    void pipToggle() {
        final boolean wasPlaying = playing;
        web.evaluateJavascript("window.mtToggle?mtToggle():''", v -> {
            boolean nowPlaying = v != null && v.contains("playing") ? true : (v != null && v.contains("paused") ? false : !wasPlaying);
            if (!nowPlaying) forcePause();
            playing = nowPlaying; updatePip();
        });
    }
    // Taking audio focus for a moment makes the WebView pause its video for sure.
    void forcePause() {
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            final AudioFocusRequest r = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build()).build();
            am.requestAudioFocus(r);
            h.postDelayed(() -> am.abandonAudioFocusRequest(r), 400);
        }
    }
    PictureInPictureParams pipParams() {
        PendingIntent pi = PendingIntent.getBroadcast(this, 1, new Intent(ACTION_PIP).setPackage(getPackageName()),
            PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        RemoteAction a = new RemoteAction(Icon.createWithResource(this, playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play),
            playing ? "Tạm dừng" : "Phát", playing ? "Tạm dừng" : "Phát", pi);
        PictureInPictureParams.Builder b = new PictureInPictureParams.Builder()
            .setAspectRatio(new Rational(16, 9)).setActions(Collections.singletonList(a));
        if (Build.VERSION.SDK_INT >= 31) b.setAutoEnterEnabled(playing).setSeamlessResizeEnabled(true);
        return b.build();
    }
    void updatePip() {
        if (Build.VERSION.SDK_INT < 26) return;
        try { setPictureInPictureParams(pipParams()); } catch (Exception ignored) {}
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); handleIntent(i); }

    // Google sign-in returns here as mytube://auth?t=TOKEN&e=SECONDS
    void handleIntent(Intent i) {
        Uri d = i == null ? null : i.getData();
        if (d == null || !"mytube".equals(d.getScheme())) return;
        if ("watch".equals(d.getHost())) {
            String v = d.getQueryParameter("v");
            if (v != null && v.matches("[\\w-]{11}")) {
                String js = "location.hash='#watch/" + v + "'";
                if (pageReady) web.evaluateJavascript(js, null); else pendingJs = js;
            }
            return;
        }
        String t = d.getQueryParameter("t"), e = d.getQueryParameter("e");
        if (t == null) return;
        String js = "window.mtAuth&&mtAuth(" + JSONObject.quote(t) + "," + JSONObject.quote(e == null ? "3600" : e) + ")";
        if (pageReady) web.evaluateJavascript(js, null); else pendingJs = js;
    }

    static String youtubeId(Uri u) {
        String host = u.getHost() == null ? "" : u.getHost().toLowerCase();
        if (!(host.endsWith("youtube.com") || host.endsWith("youtu.be") || host.endsWith("youtube-nocookie.com"))) return null;
        String id = null, path = u.getPath() == null ? "" : u.getPath();
        if (host.endsWith("youtu.be")) id = path.length() > 1 ? path.substring(1) : null;
        else if (path.startsWith("/watch")) id = u.getQueryParameter("v");
        else if (path.startsWith("/shorts/") || path.startsWith("/embed/") || path.startsWith("/live/")) id = path.split("/").length > 2 ? path.split("/")[2] : null;
        return id != null && id.matches("[\\w-]{11}") ? id : null;
    }

    void immersive(boolean on) {
        getWindow().getDecorView().setSystemUiVisibility(on ? (View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE) : 0);
    }

    // App fullscreen: hide bars and turn the screen sideways; back to normal on exit.
    void applyFullscreen(boolean on) {
        appFs = on;
        immersive(on);
        setRequestedOrientation(on ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
    }

    // Floating window: the video stays visible in a small window when leaving the app.
    @Override protected void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (playing && Build.VERSION.SDK_INT >= 26 && Build.VERSION.SDK_INT < 31) {
            web.evaluateJavascript("document.body.classList.add('pip')", null); // before the page sees itself hidden
            try { enterPictureInPictureMode(pipParams()); } catch (Exception ignored) {}
        }
    }

    @Override public void onPictureInPictureModeChanged(boolean inPip, Configuration c) {
        super.onPictureInPictureModeChanged(inPip, c);
        web.evaluateJavascript("document.body.classList.toggle('pip'," + inPip + ");window.dispatchEvent(new Event('resize'))", null);
        if (inPip) web.onResume(); // keep the video running inside the floating window
        else {
            // back to full screen: reset any zoom and re-layout once the window has its final size
            h.postDelayed(() -> { while (web.zoomOut()) {} web.evaluateJavascript("window.dispatchEvent(new Event('resize'))", null); }, 250);
            h.postDelayed(() -> web.evaluateJavascript("window.dispatchEvent(new Event('resize'))", null), 700);
        }
    }

    // When the app is no longer visible (screen off, other app, PiP closed), pause the video.
    @Override protected void onStop() {
        super.onStop();
        if (Build.VERSION.SDK_INT >= 26 && isInPictureInPictureMode()) return;
        web.evaluateJavascript("window.mtPause&&mtPause()", null);
        web.onPause();
    }
    @Override protected void onStart() { super.onStart(); web.onResume(); }

    static final int VOICE = 42, MIC_PERM = 43;
    SpeechRecognizer sr; final Handler h = new Handler(Looper.getMainLooper()); String partial = "";
    final Runnable silence = () -> { if (sr != null) sr.stopListening(); };
    void js(String code) { web.evaluateJavascript(code, null); }

    // Voice search inside the app: text appears while talking, stops by itself after ~1.5s of silence.
    void startVoice() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { startVoiceDialog(); return; }
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_PERM); return;
        }
        if (sr != null) sr.destroy();
        sr = SpeechRecognizer.createSpeechRecognizer(this);
        partial = "";
        sr.setRecognitionListener(new RecognitionListener() {
            public void onReadyForSpeech(Bundle p) { js("window.mtVoiceState&&mtVoiceState('listening')"); h.postDelayed(silence, 6000); }
            public void onBeginningOfSpeech() { h.removeCallbacks(silence); }
            public void onRmsChanged(float v) {}
            public void onBufferReceived(byte[] b) {}
            public void onEndOfSpeech() { h.removeCallbacks(silence); }
            public void onError(int err) { h.removeCallbacks(silence);
                if (!partial.isEmpty()) { js("window.mtVoice&&mtVoice(" + JSONObject.quote(partial) + ")"); partial = ""; return; }
                if (err == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) { js("window.mtVoiceState&&mtVoiceState('error',9)"); return; }
                if (err == SpeechRecognizer.ERROR_NO_MATCH || err == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) { js("window.mtVoiceState&&mtVoiceState('error'," + err + ")"); return; }
                js("window.mtVoiceState&&mtVoiceState('fallback')"); startVoiceDialog(); }
            public void onResults(Bundle r) { h.removeCallbacks(silence);
                ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                String t = l != null && !l.isEmpty() ? l.get(0) : partial; partial = "";
                js("window.mtVoice&&mtVoice(" + JSONObject.quote(t) + ")"); }
            public void onPartialResults(Bundle r) {
                ArrayList<String> l = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l != null && !l.isEmpty() && !l.get(0).isEmpty()) { partial = l.get(0);
                    js("window.mtVoicePartial&&mtVoicePartial(" + JSONObject.quote(partial) + ")");
                    h.removeCallbacks(silence); h.postDelayed(silence, 1500); } }
            public void onEvent(int t, Bundle p) {}
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "vi-VN");
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 1500);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500);
        sr.startListening(i);
    }
    @Override public void onRequestPermissionsResult(int req, String[] p, int[] g) {
        super.onRequestPermissionsResult(req, p, g);
        if (req != MIC_PERM) return;
        if (g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) startVoice();
        else js("window.mtVoiceState&&mtVoiceState('error',9)");
    }
    // Fallback: Google's own voice dialog
    void startVoiceDialog() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "vi-VN");
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Nói để tìm kiếm");
        try { startActivityForResult(i, VOICE); }
        catch (Exception e) { js("window.mtVoiceState&&mtVoiceState('error',-1)"); }
    }
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != VOICE || res != RESULT_OK || data == null) return;
        ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (r != null && !r.isEmpty()) js("window.mtVoice&&mtVoice(" + JSONObject.quote(r.get(0)) + ")");
    }
    @Override protected void onDestroy() { if (sr != null) sr.destroy(); try { unregisterReceiver(pipReceiver); } catch (Exception ignored) {} super.onDestroy(); }

    // Swipe down that starts on the video shrinks it to the mini player.
    // Taps and other touches go straight to YouTube's player as usual.
    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        if (full != null || appFs || web == null) return super.dispatchTouchEvent(e);
        float d = getResources().getDisplayMetrics().density;
        int[] loc = new int[2]; web.getLocationInWindow(loc);
        float cx = (e.getX() - loc[0]) / d, cy = (e.getY() - loc[1]) / d;
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                dragging = false;
                tracking = vw > 0 && cx >= vl && cx <= vl + vw && cy >= vt && cy <= vt + vh;
                x0 = cx; y0 = cy;
                break;
            case MotionEvent.ACTION_MOVE:
                if (tracking && !dragging) {
                    float dy = cy - y0, dx = cx - x0;
                    if (dy > 24 && dy > Math.abs(dx) * 1.5f) {
                        dragging = true;
                        MotionEvent c = MotionEvent.obtain(e); c.setAction(MotionEvent.ACTION_CANCEL);
                        super.dispatchTouchEvent(c); c.recycle();
                    }
                }
                if (dragging) { web.evaluateJavascript("window.mtDrag&&mtDrag(" + (cy - y0) + ")", null); return true; }
                break;
            case MotionEvent.ACTION_UP:
            case MotionEvent.ACTION_CANCEL:
                if (dragging) {
                    dragging = false; tracking = false;
                    web.evaluateJavascript("window.mtDragEnd&&mtDragEnd(" + (e.getActionMasked() == MotionEvent.ACTION_UP ? (cy - y0) : 0) + ")", null);
                    return true;
                }
                tracking = false;
                break;
        }
        return super.dispatchTouchEvent(e);
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override public void onBackPressed() {
        if (full != null) { web.getWebChromeClient().onHideCustomView(); return; }
        if (appFs) { web.evaluateJavascript("window.mtExitFs&&mtExitFs()", null); applyFullscreen(false); return; }
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
