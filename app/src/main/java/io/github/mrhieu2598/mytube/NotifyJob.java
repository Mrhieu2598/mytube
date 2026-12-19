package io.github.mrhieu2598.mytube;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import org.json.JSONArray;
import org.json.JSONObject;

/** Checks the user's channels every few hours and shows a notification for each new upload. */
public class NotifyJob extends JobService {
    static final int JOB_ID = 7;
    static final String PREFS = "notify";

    static void configure(Context c, String json) {
        try {
            JSONObject cfg = new JSONObject(json);
            SharedPreferences p = c.getSharedPreferences(PREFS, MODE_PRIVATE);
            p.edit().putString("cfg", json).apply();
            JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            if (!cfg.optBoolean("on") || cfg.optString("key").isEmpty()) { js.cancel(JOB_ID); return; }
            long ms = Math.max(1, cfg.optInt("hours", 3)) * 3600_000L;
            JobInfo job = new JobInfo.Builder(JOB_ID, new ComponentName(c, NotifyJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(ms)
                .setPersisted(true)
                .build();
            js.schedule(job);
        } catch (Exception ignored) {}
    }

    @Override public boolean onStartJob(final JobParameters params) {
        new Thread(() -> { try { check(); } catch (Exception ignored) {} jobFinished(params, false); }).start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters params) { return true; }

    void check() throws Exception {
        SharedPreferences p = getSharedPreferences(PREFS, MODE_PRIVATE);
        JSONObject cfg = new JSONObject(p.getString("cfg", "{}"));
        String key = cfg.optString("key");
        JSONArray chans = cfg.optJSONArray("channels");
        if (key.isEmpty() || chans == null) return;
        SharedPreferences.Editor ed = p.edit();
        int shown = 0;
        for (int i = 0; i < chans.length(); i++) {
            JSONObject ch = chans.getJSONObject(i);
            String id = ch.optString("id");
            if (!id.startsWith("UC")) continue;
            String url = "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=3&playlistId=UU"
                + id.substring(2) + "&key=" + URLEncoder.encode(key, "UTF-8");
            JSONArray items;
            try { items = new JSONObject(get(url)).optJSONArray("items"); } catch (Exception e) { continue; }
            if (items == null || items.length() == 0) continue;
            String lastSeen = p.getString("last_" + id, null);
            // first check for a channel: just remember its newest video
            String newest = items.getJSONObject(0).getJSONObject("contentDetails").optString("videoId");
            if (lastSeen == null) { ed.putString("last_" + id, newest); continue; }
            for (int k = 0; k < items.length(); k++) {
                JSONObject it = items.getJSONObject(k);
                String vid = it.getJSONObject("contentDetails").optString("videoId");
                if (vid.equals(lastSeen)) break;
                JSONObject sn = it.getJSONObject("snippet");
                if (shown < 8) { show(vid, sn.optString("title"), ch.optString("name", sn.optString("channelTitle"))); shown++; }
            }
            ed.putString("last_" + id, newest);
        }
        ed.apply();
    }

    static String get(String u) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(15000);
        try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getResponseCode() < 400 ? c.getInputStream() : c.getErrorStream(), "UTF-8"))) {
            StringBuilder b = new StringBuilder(); String l; while ((l = r.readLine()) != null) b.append(l); return b.toString();
        }
    }

    void show(String vid, String title, String channel) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel("new_videos", "Video mới", NotificationManager.IMPORTANCE_DEFAULT));
        Intent open = new Intent(this, MainActivity.class).setData(Uri.parse("mytube://watch?v=" + vid)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(this, vid.hashCode(), open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "new_videos") : new Notification.Builder(this);
        b.setSmallIcon(android.R.drawable.ic_media_play).setContentTitle(channel + " vừa đăng video mới").setContentText(title)
            .setStyle(new Notification.BigTextStyle().bigText(title)).setContentIntent(pi).setAutoCancel(true);
        nm.notify(vid.hashCode(), b.build());
    }
}
