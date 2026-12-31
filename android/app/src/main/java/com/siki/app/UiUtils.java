package com.siki.app;

import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.widget.ImageView;
import android.widget.TextView;

public class UiUtils {
    public static int dp(Context ctx, int val) {
        return Math.round(val * ctx.getResources().getDisplayMetrics().density);
    }

    public static GradientDrawable roundRect(int fillColor, int radiusDp, Context ctx) {
        GradientDrawable gd = new GradientDrawable();
        gd.setShape(GradientDrawable.RECTANGLE);
        gd.setCornerRadius(dp(ctx, radiusDp));
        gd.setColor(fillColor);
        return gd;
    }

    public static GradientDrawable roundRectStroke(int fillColor, int strokeColor, int strokeDp, int radiusDp, Context ctx) {
        GradientDrawable gd = roundRect(fillColor, radiusDp, ctx);
        gd.setStroke(dp(ctx, strokeDp), strokeColor);
        return gd;
    }

    public static GradientDrawable gradientRect(int startColor, int midColor, int endColor, int radiusDp, Context ctx) {
        GradientDrawable gd = new GradientDrawable(
            GradientDrawable.Orientation.TL_BR,
            new int[]{startColor, midColor, endColor}
        );
        gd.setShape(GradientDrawable.RECTANGLE);
        gd.setCornerRadius(dp(ctx, radiusDp));
        return gd;
    }

    public static GradientDrawable circle(int color) {
        GradientDrawable gd = new GradientDrawable();
        gd.setShape(GradientDrawable.OVAL);
        gd.setColor(color);
        return gd;
    }

    public static GradientDrawable storyRing(boolean closeFriends) {
        GradientDrawable gd;
        if (closeFriends) {
            gd = new GradientDrawable();
            gd.setShape(GradientDrawable.OVAL);
            gd.setColor(Color.parseColor("#10B981"));
        } else {
            gd = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[]{
                    Color.parseColor("#F59E0B"),
                    Color.parseColor("#EC4899"),
                    Color.parseColor("#8B5CF6")
                }
            );
            gd.setShape(GradientDrawable.OVAL);
        }
        return gd;
    }

    public static void clipCircle(ImageView view) {
        view.setScaleType(ImageView.ScaleType.CENTER_CROP);
        view.setOutlineProvider(new android.view.ViewOutlineProvider() {
            @Override
            public void getOutline(android.view.View v, android.graphics.Outline outline) {
                outline.setOval(0, 0, v.getWidth(), v.getHeight());
            }
        });
        view.setClipToOutline(true);
    }

    public static void clipRound(android.view.View view, int radiusDp) {
        int r = dp(view.getContext(), radiusDp);
        view.setOutlineProvider(new android.view.ViewOutlineProvider() {
            @Override
            public void getOutline(android.view.View v, android.graphics.Outline outline) {
                outline.setRoundRect(0, 0, v.getWidth(), v.getHeight(), r);
            }
        });
        view.setClipToOutline(true);
    }

    public static TextView label(Context ctx, String txt, float sizeSp, int color, boolean bold) {
        TextView tv = new TextView(ctx);
        tv.setText(txt);
        tv.setTextSize(sizeSp);
        tv.setTextColor(color);
        if (bold) tv.setTypeface(null, android.graphics.Typeface.BOLD);
        return tv;
    }
}
