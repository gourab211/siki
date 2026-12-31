package com.siki.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.LruCache;
import android.widget.ImageView;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MediaLoader {
    private static final LruCache<String, Bitmap> CACHE = new LruCache<>(24);
    private static final ExecutorService EXEC = Executors.newFixedThreadPool(4);
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    public static void load(Context ctx, String source, ImageView target) {
        if (target == null) return;
        if (source == null || source.trim().isEmpty()) {
            target.setImageResource(R.mipmap.ic_launcher_round);
            return;
        }
        String src = source.trim();
        target.setTag(src);
        Bitmap cached = CACHE.get(src);
        if (cached != null && !cached.isRecycled()) {
            target.setImageBitmap(cached);
            return;
        }
        Context appCtx = ctx.getApplicationContext();
        EXEC.execute(() -> {
            Bitmap bmp = decodeSource(appCtx, src);
            if (bmp != null) {
                CACHE.put(src, bmp);
                MAIN.post(() -> {
                    if (src.equals(target.getTag())) {
                        target.setImageBitmap(bmp);
                    }
                });
            }
        });
    }

    public static Bitmap decodeSource(Context ctx, String src) {
        try {
            if (src.startsWith("asset://")) {
                String path = src.substring("asset://".length());
                try (InputStream is = ctx.getAssets().open(path)) {
                    return BitmapFactory.decodeStream(is);
                }
            }
            if (src.startsWith("data:image/")) {
                int comma = src.indexOf(',');
                if (comma > 0) {
                    byte[] bytes = Base64.decode(src.substring(comma + 1), Base64.DEFAULT);
                    return BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                }
            }
            if (src.startsWith("https://")) {
                HttpURLConnection conn = (HttpURLConnection) new URL(src).openConnection();
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(10000);
                conn.setRequestProperty("User-Agent", "Siki-Android/2.0");
                try (InputStream is = conn.getInputStream()) {
                    return BitmapFactory.decodeStream(is);
                } finally {
                    conn.disconnect();
                }
            }
            if (src.startsWith("/assets/")) {
                String path = src.substring("/assets/".length());
                try (InputStream is = ctx.getAssets().open(path)) {
                    return BitmapFactory.decodeStream(is);
                }
            }
        } catch (Exception ignored) {}
        return null;
    }

    public static String compressToDataUrl(Bitmap bmp, int maxDim, int maxStrLen) {
        if (bmp == null) return "";
        int w = bmp.getWidth();
        int h = bmp.getHeight();
        if (w > maxDim || h > maxDim) {
            float ratio = Math.min((float) maxDim / w, (float) maxDim / h);
            w = Math.max(1, Math.round(w * ratio));
            h = Math.max(1, Math.round(h * ratio));
        }
        Bitmap scaled = Bitmap.createScaledBitmap(bmp, w, h, true);
        int quality = 76;
        String out = "";
        while (quality >= 20) {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            scaled.compress(Bitmap.CompressFormat.JPEG, quality, baos);
            String b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
            out = "data:image/jpeg;base64," + b64;
            if (out.length() <= maxStrLen) break;
            quality -= 10;
        }
        if (out.length() > maxStrLen) return "";
        return out;
    }
}
