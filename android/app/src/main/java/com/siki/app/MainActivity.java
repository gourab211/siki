package com.siki.app;

import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;

/**
 * Launches Siki directly in a branded Chrome Custom Tab so that:
 * - Google Sign-In works natively with shared Chrome sessionStorage & cookies
 *   (no WebView "missing initial state" or popup-blocked errors).
 * - Video Reels, Web Audio sound, and gallery/camera photo uploads run at 60fps.
 */
public class MainActivity extends AppCompatActivity {
    private static final String APP_URL = "https://vibesphere-902972498607.asia-southeast1.run.app";
    private boolean launchedOnce = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#090d16"));
        int pad = dp(32);
        root.setPadding(pad, pad, pad, pad);

        ImageView icon = new ImageView(this);
        icon.setImageResource(R.mipmap.ic_launcher_round);
        LinearLayout.LayoutParams iconLp = new LinearLayout.LayoutParams(dp(96), dp(96));
        iconLp.bottomMargin = dp(18);
        root.addView(icon, iconLp);

        TextView title = new TextView(this);
        title.setText("Siki");
        title.setTextColor(Color.WHITE);
        title.setTextSize(30f);
        title.setTypeface(null, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        root.addView(title);

        TextView subtitle = new TextView(this);
        subtitle.setText("Feed · Stories · Reels · Groups · Chat");
        subtitle.setTextColor(Color.parseColor("#94a3b8"));
        subtitle.setTextSize(14f);
        subtitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        subLp.topMargin = dp(6);
        subLp.bottomMargin = dp(28);
        root.addView(subtitle, subLp);

        Button openBtn = new Button(this);
        openBtn.setText("Open Siki");
        openBtn.setAllCaps(false);
        openBtn.setTextColor(Color.WHITE);
        openBtn.setTextSize(16f);
        openBtn.setTypeface(null, Typeface.BOLD);
        openBtn.setBackgroundColor(Color.parseColor("#4f46e5"));
        int btnPadH = dp(36);
        int btnPadV = dp(14);
        openBtn.setPadding(btnPadH, btnPadV, btnPadH, btnPadV);
        openBtn.setOnClickListener(v -> launchSiki());
        root.addView(openBtn);

        TextView hint = new TextView(this);
        hint.setText("Google Sign-In & Reels open smoothly in Chrome.");
        hint.setTextColor(Color.parseColor("#64748b"));
        hint.setTextSize(12f);
        hint.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams hintLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        hintLp.topMargin = dp(18);
        root.addView(hint, hintLp);

        setContentView(root);

        if (savedInstanceState == null && !launchedOnce) {
            launchedOnce = true;
            launchSiki();
        }
    }

    private void launchSiki() {
        Uri uri = Uri.parse(APP_URL);
        try {
            CustomTabColorSchemeParams colorParams = new CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.parseColor("#090d16"))
                .setNavigationBarColor(Color.parseColor("#090d16"))
                .build();

            CustomTabsIntent customTabsIntent = new CustomTabsIntent.Builder()
                .setDefaultColorSchemeParams(colorParams)
                .setShowTitle(false)
                .setShareState(CustomTabsIntent.SHARE_STATE_OFF)
                .setUrlBarHidingEnabled(true)
                .build();

            customTabsIntent.launchUrl(this, uri);
        } catch (Exception e) {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
