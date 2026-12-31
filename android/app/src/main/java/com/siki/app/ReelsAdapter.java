package com.siki.app;

import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.media3.common.MediaItem;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.AspectRatioFrameLayout;
import androidx.media3.ui.PlayerView;
import androidx.recyclerview.widget.RecyclerView;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class ReelsAdapter extends RecyclerView.Adapter<ReelsAdapter.ReelVH> {
    public interface ReelListener {
        void onLike(Models.Post post);
        void onComments(Models.Post post);
        void onShare(Models.Post post);
        void onSave(Models.Post post);
        void onFollow(Models.Post post);
        void onRepost(Models.Post post);
        void onRemix();
    }

    private final Context ctx;
    private final ReelListener listener;
    private final List<Models.Post> items = new ArrayList<>();
    private final Set<String> likedIds = new HashSet<>();
    private final Set<String> savedIds = new HashSet<>();
    private final Set<String> followingIds = new HashSet<>();
    private final Map<Integer, ReelVH> holders = new HashMap<>();
    private int activePos = 0;
    private boolean muted = false;
    private boolean screenVisible = false;
    private final Handler handler = new Handler(Looper.getMainLooper());

    public ReelsAdapter(Context ctx, ReelListener listener) {
        this.ctx = ctx;
        this.listener = listener;
        startProgressLoop();
    }

    public void setData(List<Models.Post> posts, Set<String> likes, Set<String> saves, Set<String> follows) {
        items.clear();
        items.addAll(posts);
        likedIds.clear();
        likedIds.addAll(likes);
        savedIds.clear();
        savedIds.addAll(saves);
        followingIds.clear();
        followingIds.addAll(follows);
        notifyDataSetChanged();
    }

    public void setMuted(boolean m) {
        this.muted = m;
        for (ReelVH vh : holders.values()) {
            if (vh.player != null) vh.player.setVolume(muted ? 0f : 1f);
        }
    }

    public boolean isMuted() { return muted; }

    public void setActivePosition(int pos) {
        this.activePos = pos;
        syncPlayback();
    }

    public void setScreenVisible(boolean visible) {
        this.screenVisible = visible;
        syncPlayback();
    }

    public void releaseAll() {
        handler.removeCallbacksAndMessages(null);
        for (ReelVH vh : holders.values()) {
            if (vh.player != null) {
                vh.player.release();
                vh.player = null;
            }
        }
        holders.clear();
    }

    private void syncPlayback() {
        for (Map.Entry<Integer, ReelVH> e : holders.entrySet()) {
            ReelVH vh = e.getValue();
            if (vh.player == null) continue;
            if (screenVisible && e.getKey() == activePos && !vh.userPaused) {
                vh.player.setVolume(muted ? 0f : 1f);
                vh.player.play();
                vh.playIcon.setVisibility(View.GONE);
            } else {
                vh.player.pause();
            }
        }
    }

    private void startProgressLoop() {
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                ReelVH vh = holders.get(activePos);
                if (vh != null && vh.player != null && screenVisible) {
                    long dur = Math.max(1L, vh.player.getDuration());
                    long pos = Math.max(0L, vh.player.getCurrentPosition());
                    if (dur > 100L) {
                        vh.progress.setProgress((int) Math.min(1000, (pos * 1000L) / dur));
                        vh.timeTv.setText(Models.fmtSec(pos) + " / " + Models.fmtSec(dur));
                    }
                    if (!vh.userPaused) {
                        vh.discTv.setRotation((vh.discTv.getRotation() + 8f) % 360f);
                    }
                }
                handler.postDelayed(this, 200L);
            }
        }, 200L);
    }

    @NonNull
    @Override
    public ReelVH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        FrameLayout root = new FrameLayout(ctx);
        root.setLayoutParams(new RecyclerView.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        root.setBackgroundColor(Color.BLACK);

        PlayerView playerView = new PlayerView(ctx);
        playerView.setUseController(false);
        playerView.setResizeMode(AspectRatioFrameLayout.RESIZE_MODE_ZOOM);
        root.addView(playerView, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        ImageView imgFallback = new ImageView(ctx);
        imgFallback.setScaleType(ImageView.ScaleType.CENTER_CROP);
        root.addView(imgFallback, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        View scrim = new View(ctx);
        scrim.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{Color.parseColor("#55000000"), Color.TRANSPARENT, Color.TRANSPARENT, Color.parseColor("#CC000000")}));
        root.addView(scrim, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        TextView playIcon = UiUtils.label(ctx, "▶", 44f, Color.WHITE, true);
        playIcon.setGravity(Gravity.CENTER);
        playIcon.setBackground(UiUtils.circle(Color.parseColor("#88000000")));
        playIcon.setVisibility(View.GONE);
        FrameLayout.LayoutParams playLp = new FrameLayout.LayoutParams(UiUtils.dp(ctx, 76), UiUtils.dp(ctx, 76));
        playLp.gravity = Gravity.CENTER;
        root.addView(playIcon, playLp);

        TextView heartBurst = UiUtils.label(ctx, "❤️", 82f, Color.WHITE, true);
        heartBurst.setAlpha(0f);
        FrameLayout.LayoutParams hbLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        hbLp.gravity = Gravity.CENTER;
        root.addView(heartBurst, hbLp);

        // Right Action Rail
        LinearLayout rail = new LinearLayout(ctx);
        rail.setOrientation(LinearLayout.VERTICAL);
        rail.setGravity(Gravity.CENTER_HORIZONTAL);
        TextView likeBtn = railBtn(ctx, "🤍");
        TextView cmtBtn = railBtn(ctx, "💬");
        TextView repostBtn = railBtn(ctx, "🔁");
        TextView shareBtn = railBtn(ctx, "✈");
        TextView saveBtn = railBtn(ctx, "📑");
        rail.addView(likeBtn);
        rail.addView(UiUtils.label(ctx, "Like", 11f, Color.WHITE, true), centerWrapLp(ctx, 12));
        rail.addView(cmtBtn);
        rail.addView(UiUtils.label(ctx, "Reply", 11f, Color.WHITE, true), centerWrapLp(ctx, 12));
        rail.addView(repostBtn);
        rail.addView(shareBtn);
        rail.addView(saveBtn);
        FrameLayout.LayoutParams railLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        railLp.gravity = Gravity.END | Gravity.BOTTOM;
        railLp.rightMargin = UiUtils.dp(ctx, 14);
        railLp.bottomMargin = UiUtils.dp(ctx, 90);
        root.addView(rail, railLp);

        // Bottom info
        LinearLayout info = new LinearLayout(ctx);
        info.setOrientation(LinearLayout.VERTICAL);
        LinearLayout authorRow = new LinearLayout(ctx);
        authorRow.setOrientation(LinearLayout.HORIZONTAL);
        authorRow.setGravity(Gravity.CENTER_VERTICAL);
        ImageView avatar = new ImageView(ctx);
        UiUtils.clipCircle(avatar);
        authorRow.addView(avatar, new LinearLayout.LayoutParams(UiUtils.dp(ctx, 38), UiUtils.dp(ctx, 38)));
        TextView authorTv = UiUtils.label(ctx, "", 14f, Color.WHITE, true);
        LinearLayout.LayoutParams aLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        aLp.leftMargin = UiUtils.dp(ctx, 10);
        aLp.rightMargin = UiUtils.dp(ctx, 10);
        authorRow.addView(authorTv, aLp);
        TextView followBtn = UiUtils.label(ctx, "Follow", 11f, Color.WHITE, true);
        followBtn.setPadding(UiUtils.dp(ctx, 12), UiUtils.dp(ctx, 5), UiUtils.dp(ctx, 12), UiUtils.dp(ctx, 5));
        followBtn.setBackground(UiUtils.roundRectStroke(Color.parseColor("#44000000"), Color.WHITE, 1, 10, ctx));
        authorRow.addView(followBtn);
        info.addView(authorRow);

        TextView captionTv = UiUtils.label(ctx, "", 13f, Color.parseColor("#F1F5F9"), false);
        captionTv.setMaxLines(2);
        LinearLayout.LayoutParams capLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        capLp.topMargin = UiUtils.dp(ctx, 8);
        info.addView(captionTv, capLp);

        LinearLayout audioRow = new LinearLayout(ctx);
        audioRow.setOrientation(LinearLayout.HORIZONTAL);
        audioRow.setGravity(Gravity.CENTER_VERTICAL);
        LinearLayout.LayoutParams arLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        arLp.topMargin = UiUtils.dp(ctx, 8);
        TextView discTv = UiUtils.label(ctx, "💿", 15f, Color.WHITE, false);
        audioRow.addView(discTv);
        TextView audioTv = UiUtils.label(ctx, "Original Audio", 11f, Color.parseColor("#E2E8F0"), false);
        LinearLayout.LayoutParams atLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        atLp.leftMargin = UiUtils.dp(ctx, 6);
        audioRow.addView(audioTv, atLp);
        TextView timeTv = UiUtils.label(ctx, "0:00 / 0:12", 11f, Color.WHITE, true);
        audioRow.addView(timeTv);
        info.addView(audioRow, arLp);

        FrameLayout.LayoutParams infoLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        infoLp.gravity = Gravity.BOTTOM;
        infoLp.leftMargin = UiUtils.dp(ctx, 16);
        infoLp.rightMargin = UiUtils.dp(ctx, 80);
        infoLp.bottomMargin = UiUtils.dp(ctx, 26);
        root.addView(info, infoLp);

        ProgressBar progress = new ProgressBar(ctx, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(1000);
        progress.setProgress(0);
        progress.getProgressDrawable().setColorFilter(Color.WHITE, android.graphics.PorterDuff.Mode.SRC_IN);
        FrameLayout.LayoutParams prLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, UiUtils.dp(ctx, 3));
        prLp.gravity = Gravity.BOTTOM;
        prLp.leftMargin = UiUtils.dp(ctx, 12);
        prLp.rightMargin = UiUtils.dp(ctx, 12);
        prLp.bottomMargin = UiUtils.dp(ctx, 10);
        root.addView(progress, prLp);

        return new ReelVH(root, playerView, imgFallback, playIcon, heartBurst,
            likeBtn, cmtBtn, repostBtn, shareBtn, saveBtn, avatar, authorTv,
            followBtn, captionTv, discTv, audioTv, timeTv, progress);
    }

    private static TextView railBtn(Context ctx, String emoji) {
        TextView tv = UiUtils.label(ctx, emoji, 26f, Color.WHITE, false);
        tv.setGravity(Gravity.CENTER);
        int p = UiUtils.dp(ctx, 8);
        tv.setPadding(p, p, p, UiUtils.dp(ctx, 2));
        return tv;
    }

    private static LinearLayout.LayoutParams centerWrapLp(Context ctx, int bottomMarginDp) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = UiUtils.dp(ctx, bottomMarginDp);
        return lp;
    }

    @Override
    public void onBindViewHolder(@NonNull ReelVH vh, int position) {
        Models.Post p = items.get(position);
        holders.put(position, vh);
        vh.userPaused = false;
        vh.playIcon.setVisibility(View.GONE);
        vh.authorTv.setText("@" + (p.authorUsername == null || p.authorUsername.isEmpty() ? p.authorName : p.authorUsername));
        vh.captionTv.setText(p.caption);
        vh.audioTv.setText(p.audioLabel == null || p.audioLabel.isEmpty() ? "Original Audio" : p.audioLabel);
        MediaLoader.load(ctx, p.authorAvatar, vh.avatar);

        vh.likeBtn.setText(likedIds.contains(p.id) ? "❤️" : "🤍");
        vh.saveBtn.setText(savedIds.contains(p.id) ? "🔖" : "📑");
        if (p.isSample) {
            vh.followBtn.setText("Remix");
            vh.followBtn.setOnClickListener(v -> listener.onRemix());
        } else {
            boolean fol = followingIds.contains(p.ownerId);
            vh.followBtn.setText(fol ? "Following" : "Follow");
            vh.followBtn.setOnClickListener(v -> listener.onFollow(p));
        }

        if (vh.player != null) {
            vh.player.release();
            vh.player = null;
        }

        Uri videoUri = resolveVideoUri(p.mediaUrl);
        if (videoUri != null) {
            vh.playerView.setVisibility(View.VISIBLE);
            vh.imgFallback.setVisibility(View.GONE);
            ExoPlayer exo = new ExoPlayer.Builder(ctx).build();
            exo.setRepeatMode(Player.REPEAT_MODE_ONE);
            exo.setVolume(muted ? 0f : 1f);
            exo.setMediaItem(MediaItem.fromUri(videoUri));
            exo.prepare();
            vh.player = exo;
            vh.playerView.setPlayer(exo);
            if (screenVisible && position == activePos) {
                exo.play();
            }
        } else {
            vh.playerView.setVisibility(View.GONE);
            vh.imgFallback.setVisibility(View.VISIBLE);
            MediaLoader.load(ctx, p.mediaUrl, vh.imgFallback);
        }

        vh.itemView.setOnClickListener(v -> {
            long now = System.currentTimeMillis();
            if (now - vh.lastTapMs < 280L) {
                vh.lastTapMs = 0L;
                triggerHeartBurst(vh.heartBurst);
                if (!likedIds.contains(p.id)) {
                    vh.likeBtn.setText("❤️");
                    listener.onLike(p);
                }
            } else {
                vh.lastTapMs = now;
                if (vh.player != null) {
                    vh.userPaused = !vh.userPaused;
                    if (vh.userPaused) {
                        vh.player.pause();
                        vh.playIcon.setVisibility(View.VISIBLE);
                    } else {
                        vh.player.play();
                        vh.playIcon.setVisibility(View.GONE);
                    }
                }
            }
        });

        vh.likeBtn.setOnClickListener(v -> listener.onLike(p));
        vh.cmtBtn.setOnClickListener(v -> listener.onComments(p));
        vh.repostBtn.setOnClickListener(v -> listener.onRepost(p));
        vh.shareBtn.setOnClickListener(v -> listener.onShare(p));
        vh.saveBtn.setOnClickListener(v -> listener.onSave(p));
    }

    private Uri resolveVideoUri(String mediaUrl) {
        if (mediaUrl == null) return null;
        if (mediaUrl.startsWith("raw://")) {
            String rawName = mediaUrl.substring("raw://".length());
            int resId = ctx.getResources().getIdentifier(rawName, "raw", ctx.getPackageName());
            if (resId != 0) {
                return Uri.parse("android.resource://" + ctx.getPackageName() + "/" + resId);
            }
            return null;
        }
        if (mediaUrl.startsWith("https://") && Models.isVideoUrl(mediaUrl)) {
            return Uri.parse(mediaUrl);
        }
        return null;
    }

    private void triggerHeartBurst(View heart) {
        heart.setAlpha(1f);
        heart.setScaleX(0.3f);
        heart.setScaleY(0.3f);
        AnimatorSet set = new AnimatorSet();
        set.playTogether(
            ObjectAnimator.ofFloat(heart, "scaleX", 0.3f, 1.35f, 1f),
            ObjectAnimator.ofFloat(heart, "scaleY", 0.3f, 1.35f, 1f),
            ObjectAnimator.ofFloat(heart, "alpha", 1f, 1f, 0f)
        );
        set.setDuration(750L);
        set.start();
    }

    @Override
    public void onViewRecycled(@NonNull ReelVH holder) {
        super.onViewRecycled(holder);
        if (holder.player != null) {
            holder.player.release();
            holder.player = null;
        }
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class ReelVH extends RecyclerView.ViewHolder {
        final PlayerView playerView;
        final ImageView imgFallback, avatar;
        final TextView playIcon, heartBurst, likeBtn, cmtBtn, repostBtn, shareBtn, saveBtn;
        final TextView authorTv, followBtn, captionTv, discTv, audioTv, timeTv;
        final ProgressBar progress;
        ExoPlayer player;
        boolean userPaused = false;
        long lastTapMs = 0L;

        ReelVH(View itemView, PlayerView pv, ImageView img, TextView play, TextView hb,
               TextView like, TextView cmt, TextView rep, TextView sh, TextView sv,
               ImageView av, TextView au, TextView fol, TextView cap, TextView disc,
               TextView aud, TextView time, ProgressBar prog) {
            super(itemView);
            this.playerView = pv;
            this.imgFallback = img;
            this.playIcon = play;
            this.heartBurst = hb;
            this.likeBtn = like;
            this.cmtBtn = cmt;
            this.repostBtn = rep;
            this.shareBtn = sh;
            this.saveBtn = sv;
            this.avatar = av;
            this.authorTv = au;
            this.followBtn = fol;
            this.captionTv = cap;
            this.discTv = disc;
            this.audioTv = aud;
            this.timeTv = time;
            this.progress = prog;
        }
    }
}
