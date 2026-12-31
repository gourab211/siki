package com.siki.app;

import android.app.Dialog;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsIntent;
import androidx.core.splashscreen.SplashScreen;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import androidx.viewpager2.widget.ViewPager2;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Siki v2.0.0 — Full Native Android Social App
 * Zero browser chrome: Home Feed, Stories Viewer, Media3 ExoPlayer Reels,
 * CameraX Studio, Explore & Groups, Activity, Profile, and live Firebase sync.
 */
public class MainActivity extends AppCompatActivity {
    private SessionStore store;
    private ApiClient api;
    private Models.Profile myProfile;

    private final List<Models.Post> allPosts = new ArrayList<>();
    private final List<Models.Story> allStories = new ArrayList<>();
    private final List<Models.Group> allGroups = new ArrayList<>();
    private final List<Models.Profile> allProfiles = new ArrayList<>();
    private final List<Models.NotificationItem> myNotifs = new ArrayList<>();
    private final Set<String> likedPostIds = new HashSet<>();
    private final Set<String> savedPostIds = new HashSet<>();
    private final Set<String> followingUids = new HashSet<>();
    private final Set<String> joinedGroupIds = new HashSet<>();

    private String activeTab = "home"; // home | reels | explore | notifs | profile
    private String exploreMode = "posts"; // posts | groups
    private String exploreQuery = "";
    private String reelsFilter = "all"; // all | friends

    private LinearLayout rootLayout;
    private FrameLayout contentFrame;
    private LinearLayout bottomNav;
    private View homeView, reelsView, exploreView, notifsView, profileView;
    private SwipeRefreshLayout homeSwipe;
    private LinearLayout homeFeedList;
    private ViewPager2 reelsPager;
    private ReelsAdapter reelsAdapter;
    private TextView reelsMuteBtn;
    private LinearLayout exploreList, notifsList, profileWrap;
    private Dialog storyDialog;
    private Handler storyHandler = new Handler(Looper.getMainLooper());
    private int storyIdx = 0;

    private ActivityResultLauncher<Intent> studioLauncher;
    private ActivityResultLauncher<String> avatarPickerLauncher;
    private Bitmap pendingAvatarBitmap = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);

        store = new SessionStore(this);
        api = new ApiClient(store);

        studioLauncher = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), res -> {
            if (res.getResultCode() == RESULT_OK) {
                String t = res.getData() != null ? res.getData().getStringExtra("published_tab") : "home";
                refreshAllData();
                if (t != null) switchTab(t);
            }
        });

        avatarPickerLauncher = registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
            if (uri == null) return;
            try (InputStream is = getContentResolver().openInputStream(uri)) {
                pendingAvatarBitmap = BitmapFactory.decodeStream(is);
                Toast.makeText(this, "New photo ready — tap Save!", Toast.LENGTH_SHORT).show();
            } catch (Exception ignored) {}
        });

        loadOfflineDefaults();
        buildShell();
        handleAuthIntent(getIntent());
        switchTab("home");
        refreshAllData();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleAuthIntent(intent);
    }

    private boolean isDark() { return store.isDarkMode(); }
    private int bgColor() { return Color.parseColor(isDark() ? "#090D16" : "#F8FAFC"); }
    private int cardColor() { return Color.parseColor(isDark() ? "#111827" : "#FFFFFF"); }
    private int borderColor() { return Color.parseColor(isDark() ? "#1F2937" : "#E2E8F0"); }
    private int textPrimary() { return Color.parseColor(isDark() ? "#F8FAFC" : "#0F172A"); }
    private int textMuted() { return Color.parseColor(isDark() ? "#94A3B8" : "#64748B"); }

    private void loadOfflineDefaults() {
        allPosts.clear();
        allPosts.addAll(Models.samplePosts());
        allStories.clear();
        allStories.addAll(Models.sampleStories());
        allGroups.clear();
        allGroups.addAll(Models.sampleGroups());
    }

    private void handleAuthIntent(Intent intent) {
        if (intent == null || intent.getData() == null) return;
        Uri data = intent.getData();
        if (!"siki".equals(data.getScheme()) || !"auth".equals(data.getHost())) return;
        String fragment = data.getFragment();
        if (fragment == null || fragment.isEmpty()) return;

        Map<String, String> params = new HashMap<>();
        for (String pair : fragment.split("&")) {
            int eq = pair.indexOf('=');
            if (eq > 0) {
                String k = Uri.decode(pair.substring(0, eq));
                String v = Uri.decode(pair.substring(eq + 1));
                params.put(k, v);
            }
        }
        String expectedNonce = store.consumeAuthNonce();
        String gotState = params.get("state");
        if (expectedNonce.isEmpty() || !expectedNonce.equals(gotState)) {
            Toast.makeText(this, "Sign-in expired. Please try again.", Toast.LENGTH_LONG).show();
            return;
        }
        String idTok = params.get("idToken");
        String refTok = params.get("refreshToken");
        String uid = params.get("uid");
        String name = params.get("name");
        String email = params.get("email");
        String photo = params.get("photo");
        if (idTok == null || idTok.isEmpty() || uid == null || uid.isEmpty()) {
            Toast.makeText(this, "Sign-in failed — missing token.", Toast.LENGTH_LONG).show();
            return;
        }
        store.saveSession(idTok, refTok, uid, name, email, photo);
        Toast.makeText(this, "Welcome, " + Models.extractFirstName(name) + "!", Toast.LENGTH_LONG).show();
        refreshAllData();
    }

    private void startGoogleSignIn() {
        String nonce = store.createAuthNonce();
        Uri authUri = Uri.parse(Models.WEB_APP_URL + "/?nativeAuth=1&nativeState=" + Uri.encode(nonce));
        try {
            CustomTabColorSchemeParams colors = new CustomTabColorSchemeParams.Builder()
                .setToolbarColor(Color.parseColor("#090D16"))
                .setNavigationBarColor(Color.parseColor("#090D16"))
                .build();
            CustomTabsIntent cti = new CustomTabsIntent.Builder()
                .setDefaultColorSchemeParams(colors)
                .setShowTitle(false)
                .setShareState(CustomTabsIntent.SHARE_STATE_OFF)
                .build();
            cti.launchUrl(this, authUri);
        } catch (Exception e) {
            startActivity(new Intent(Intent.ACTION_VIEW, authUri));
        }
    }

    private void buildShell() {
        getWindow().setStatusBarColor(bgColor());
        getWindow().setNavigationBarColor(cardColor());

        rootLayout = new LinearLayout(this);
        rootLayout.setOrientation(LinearLayout.VERTICAL);
        rootLayout.setBackgroundColor(bgColor());

        contentFrame = new FrameLayout(this);
        rootLayout.addView(contentFrame, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        homeView = buildHomeView();
        reelsView = buildReelsView();
        exploreView = buildExploreView();
        notifsView = buildNotifsView();
        profileView = buildProfileView();

        contentFrame.addView(homeView);
        contentFrame.addView(reelsView);
        contentFrame.addView(exploreView);
        contentFrame.addView(notifsView);
        contentFrame.addView(profileView);

        bottomNav = buildBottomNav();
        rootLayout.addView(bottomNav);
        setContentView(rootLayout);
    }

    private LinearLayout buildBottomNav() {
        LinearLayout nav = new LinearLayout(this);
        nav.setOrientation(LinearLayout.HORIZONTAL);
        nav.setGravity(Gravity.CENTER_VERTICAL);
        nav.setBackgroundColor(Color.parseColor(isDark() ? "#0E1420" : "#FFFFFF"));
        nav.setPadding(UiUtils.dp(this, 6), UiUtils.dp(this, 8), UiUtils.dp(this, 6), UiUtils.dp(this, 10));

        nav.addView(navItem("home", "🏠", "Home"));
        nav.addView(navItem("reels", "🎬", "Reels"));
        nav.addView(navStudioButton());
        nav.addView(navItem("explore", "🔍", "Explore"));
        nav.addView(navItem("profile", "👤", "Profile"));
        return nav;
    }

    private View navItem(String tabId, String icon, String label) {
        LinearLayout item = new LinearLayout(this);
        item.setOrientation(LinearLayout.VERTICAL);
        item.setGravity(Gravity.CENTER);
        boolean active = tabId.equals(activeTab);
        TextView ic = UiUtils.label(this, icon, 20f, active ? textPrimary() : textMuted(), false);
        TextView lb = UiUtils.label(this, label, 10f, active ? textPrimary() : textMuted(), active);
        item.addView(ic);
        item.addView(lb);
        item.setOnClickListener(v -> switchTab(tabId));
        return item;
    }

    private View navStudioButton() {
        FrameLayout wrap = new FrameLayout(this);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        wrap.setLayoutParams(lp);
        TextView plus = UiUtils.label(this, "+", 24f, Color.WHITE, true);
        plus.setGravity(Gravity.CENTER);
        plus.setBackground(UiUtils.gradientRect(
            Color.parseColor("#4F46E5"), Color.parseColor("#9333EA"), Color.parseColor("#DB2777"), 14, this));
        FrameLayout.LayoutParams pLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 44), UiUtils.dp(this, 36));
        pLp.gravity = Gravity.CENTER;
        wrap.addView(plus, pLp);
        wrap.setOnClickListener(v -> openStudio("story"));
        return wrap;
    }

    private void rebuildBottomNav() {
        int idx = rootLayout.indexOfChild(bottomNav);
        if (idx >= 0) rootLayout.removeViewAt(idx);
        bottomNav = buildBottomNav();
        for (int i = 0; i < bottomNav.getChildCount(); i++) {
            View c = bottomNav.getChildAt(i);
            c.setLayoutParams(new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        }
        rootLayout.addView(bottomNav);
    }

    private void switchTab(String tab) {
        activeTab = tab;
        homeView.setVisibility("home".equals(tab) ? View.VISIBLE : View.GONE);
        reelsView.setVisibility("reels".equals(tab) ? View.VISIBLE : View.GONE);
        exploreView.setVisibility("explore".equals(tab) ? View.VISIBLE : View.GONE);
        notifsView.setVisibility("notifs".equals(tab) ? View.VISIBLE : View.GONE);
        profileView.setVisibility("profile".equals(tab) ? View.VISIBLE : View.GONE);
        if (reelsAdapter != null) reelsAdapter.setScreenVisible("reels".equals(tab));
        rebuildBottomNav();

        if ("home".equals(tab)) renderHome();
        else if ("reels".equals(tab)) renderReels();
        else if ("explore".equals(tab)) renderExplore();
        else if ("notifs".equals(tab)) renderNotifs();
        else if ("profile".equals(tab)) renderProfile();
    }

    private void openStudio(String tab) {
        Intent i = new Intent(this, StudioActivity.class);
        i.putExtra("tab", tab);
        studioLauncher.launch(i);
    }

    private void refreshAllData() {
        if (store.isSignedIn()) {
            api.ensureProfile((prof, err) -> {
                if (prof != null) myProfile = prof;
                if ("profile".equals(activeTab)) renderProfile();
            });
            api.fetchNotifications((list, err) -> {
                if (list != null) {
                    myNotifs.clear();
                    myNotifs.addAll(list);
                }
                if ("notifs".equals(activeTab)) renderNotifs();
            });
        }
        api.fetchPublicPosts((posts, err) -> {
            List<Models.Post> merged = new ArrayList<>();
            if (posts != null) merged.addAll(posts);
            merged.addAll(Models.samplePosts());
            allPosts.clear();
            allPosts.addAll(merged);
            if (homeSwipe != null) homeSwipe.setRefreshing(false);
            if ("home".equals(activeTab)) renderHome();
            if ("reels".equals(activeTab)) renderReels();
            if ("explore".equals(activeTab)) renderExplore();
            if ("profile".equals(activeTab)) renderProfile();
        });
        api.fetchPublicStories((stories, err) -> {
            List<Models.Story> merged = new ArrayList<>();
            if (stories != null) merged.addAll(stories);
            merged.addAll(Models.sampleStories());
            allStories.clear();
            allStories.addAll(merged);
            if ("home".equals(activeTab)) renderHome();
        });
        api.fetchPublicGroups((groups, err) -> {
            List<Models.Group> merged = new ArrayList<>();
            if (groups != null) merged.addAll(groups);
            merged.addAll(Models.sampleGroups());
            allGroups.clear();
            allGroups.addAll(merged);
            if ("explore".equals(activeTab)) renderExplore();
        });
        api.fetchProfiles((profiles, err) -> {
            if (profiles != null) {
                allProfiles.clear();
                allProfiles.addAll(profiles);
            }
        });
    }

    // ==================== HOME FEED ====================
    private View buildHomeView() {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);

        // Top Bar (+ | Siki | Theme | Heart)
        LinearLayout hdr = new LinearLayout(this);
        hdr.setOrientation(LinearLayout.HORIZONTAL);
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        hdr.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 12), UiUtils.dp(this, 14), UiUtils.dp(this, 10));
        hdr.setBackgroundColor(cardColor());

        ImageView logo = new ImageView(this);
        UiUtils.clipRound(logo, 8);
        MediaLoader.load(this, "asset://siki-icon.jpg", logo);
        hdr.addView(logo, new LinearLayout.LayoutParams(UiUtils.dp(this, 30), UiUtils.dp(this, 30)));
        TextView brand = UiUtils.label(this, "  Siki", 22f, textPrimary(), true);
        hdr.addView(brand, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView themeBtn = UiUtils.label(this, isDark() ? "☀️" : "🌙", 18f, textPrimary(), false);
        themeBtn.setPadding(UiUtils.dp(this, 10), UiUtils.dp(this, 4), UiUtils.dp(this, 10), UiUtils.dp(this, 4));
        themeBtn.setOnClickListener(v -> {
            store.setDarkMode(!isDark());
            recreate();
        });
        hdr.addView(themeBtn);

        TextView heartBtn = UiUtils.label(this, "♡", 22f, textPrimary(), true);
        heartBtn.setPadding(UiUtils.dp(this, 10), UiUtils.dp(this, 2), UiUtils.dp(this, 6), UiUtils.dp(this, 2));
        heartBtn.setOnClickListener(v -> switchTab("notifs"));
        hdr.addView(heartBtn);
        wrap.addView(hdr);

        homeSwipe = new SwipeRefreshLayout(this);
        homeSwipe.setOnRefreshListener(this::refreshAllData);
        ScrollView sv = new ScrollView(this);
        homeFeedList = new LinearLayout(this);
        homeFeedList.setOrientation(LinearLayout.VERTICAL);
        homeFeedList.setPadding(UiUtils.dp(this, 10), UiUtils.dp(this, 8), UiUtils.dp(this, 10), UiUtils.dp(this, 24));
        sv.addView(homeFeedList);
        homeSwipe.addView(sv);
        wrap.addView(homeSwipe, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        return wrap;
    }

    private void renderHome() {
        homeFeedList.removeAllViews();

        // Stories tray
        HorizontalScrollView hsv = new HorizontalScrollView(this);
        hsv.setHorizontalScrollBarEnabled(false);
        LinearLayout tray = new LinearLayout(this);
        tray.setOrientation(LinearLayout.HORIZONTAL);
        tray.setPadding(UiUtils.dp(this, 4), UiUtils.dp(this, 4), UiUtils.dp(this, 4), UiUtils.dp(this, 10));

        // Your story button
        tray.addView(storyCircle(
            "Your story",
            myProfile != null ? myProfile.avatarUrl : "asset://siki-icon.jpg",
            false, false, true, v -> openStudio("story")
        ));
        for (int i = 0; i < allStories.size(); i++) {
            final int idx = i;
            Models.Story s = allStories.get(i);
            tray.addView(storyCircle(
                s.authorUsername == null || s.authorUsername.isEmpty() ? s.authorName : s.authorUsername,
                s.authorAvatar.isEmpty() ? s.mediaUrl : s.authorAvatar,
                !s.isPublic, s.isLive, false, v -> openStoryViewer(idx)
            ));
        }
        hsv.addView(tray);
        homeFeedList.addView(hsv);

        // Quick sign-in banner if logged out
        if (!store.isSignedIn()) {
            LinearLayout banner = new LinearLayout(this);
            banner.setOrientation(LinearLayout.HORIZONTAL);
            banner.setGravity(Gravity.CENTER_VERTICAL);
            banner.setBackground(UiUtils.gradientRect(
                Color.parseColor("#312E81"), Color.parseColor("#4F46E5"), Color.parseColor("#9333EA"), 16, this));
            int p = UiUtils.dp(this, 14);
            banner.setPadding(p, p, p, p);
            LinearLayout.LayoutParams bLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            bLp.bottomMargin = UiUtils.dp(this, 12);
            LinearLayout txtCol = new LinearLayout(this);
            txtCol.setOrientation(LinearLayout.VERTICAL);
            txtCol.addView(UiUtils.label(this, "Welcome to Siki", 14f, Color.WHITE, true));
            txtCol.addView(UiUtils.label(this, "Sign in with Google to post, like & comment live.", 11f, Color.parseColor("#E0E7FF"), false));
            banner.addView(txtCol, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            TextView signBtn = UiUtils.label(this, "Sign In", 12f, Color.parseColor("#1E1B4B"), true);
            signBtn.setBackground(UiUtils.roundRect(Color.WHITE, 18, this));
            signBtn.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 8), UiUtils.dp(this, 14), UiUtils.dp(this, 8));
            signBtn.setOnClickListener(v -> startGoogleSignIn());
            banner.addView(signBtn);
            homeFeedList.addView(banner, bLp);
        }

        for (Models.Post p : allPosts) {
            homeFeedList.addView(buildPostCard(p));
        }
    }

    private View storyCircle(String name, String img, boolean closeFriends, boolean live, boolean addOwn, View.OnClickListener click) {
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        LinearLayout.LayoutParams cLp = new LinearLayout.LayoutParams(UiUtils.dp(this, 76), ViewGroup.LayoutParams.WRAP_CONTENT);
        cLp.rightMargin = UiUtils.dp(this, 6);
        col.setLayoutParams(cLp);

        FrameLayout ring = new FrameLayout(this);
        if (!addOwn) {
            ring.setBackground(UiUtils.storyRing(closeFriends));
            ring.setPadding(UiUtils.dp(this, 3), UiUtils.dp(this, 3), UiUtils.dp(this, 3), UiUtils.dp(this, 3));
        }
        ImageView av = new ImageView(this);
        UiUtils.clipCircle(av);
        MediaLoader.load(this, img, av);
        FrameLayout.LayoutParams avLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 60), UiUtils.dp(this, 60));
        avLp.gravity = Gravity.CENTER;
        ring.addView(av, avLp);

        if (addOwn) {
            TextView plus = UiUtils.label(this, "+", 14f, Color.WHITE, true);
            plus.setGravity(Gravity.CENTER);
            plus.setBackground(UiUtils.circle(Color.parseColor("#4F46E5")));
            FrameLayout.LayoutParams pLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 22), UiUtils.dp(this, 22));
            pLp.gravity = Gravity.END | Gravity.BOTTOM;
            ring.addView(plus, pLp);
        } else if (live) {
            TextView liveBadge = UiUtils.label(this, "LIVE", 8f, Color.WHITE, true);
            liveBadge.setBackground(UiUtils.roundRect(Color.parseColor("#E11D48"), 6, this));
            liveBadge.setPadding(UiUtils.dp(this, 5), UiUtils.dp(this, 1), UiUtils.dp(this, 5), UiUtils.dp(this, 1));
            FrameLayout.LayoutParams lLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            lLp.gravity = Gravity.CENTER_HORIZONTAL | Gravity.BOTTOM;
            ring.addView(liveBadge, lLp);
        } else if (closeFriends) {
            TextView star = UiUtils.label(this, "★", 10f, Color.WHITE, true);
            star.setGravity(Gravity.CENTER);
            star.setBackground(UiUtils.circle(Color.parseColor("#10B981")));
            FrameLayout.LayoutParams sLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 18), UiUtils.dp(this, 18));
            sLp.gravity = Gravity.END | Gravity.BOTTOM;
            ring.addView(star, sLp);
        }

        col.addView(ring);
        TextView lbl = UiUtils.label(this, name, 11f, textPrimary(), false);
        lbl.setMaxLines(1);
        lbl.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams tLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tLp.topMargin = UiUtils.dp(this, 4);
        col.addView(lbl, tLp);
        col.setOnClickListener(click);
        return col;
    }

    private View buildPostCard(Models.Post p) {
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setBackground(UiUtils.roundRectStroke(cardColor(), borderColor(), 1, 18, this));
        LinearLayout.LayoutParams cLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        cLp.bottomMargin = UiUtils.dp(this, 14);
        card.setLayoutParams(cLp);

        // Header
        LinearLayout hdr = new LinearLayout(this);
        hdr.setOrientation(LinearLayout.HORIZONTAL);
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        hdr.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 10), UiUtils.dp(this, 12), UiUtils.dp(this, 8));
        ImageView av = new ImageView(this);
        UiUtils.clipCircle(av);
        MediaLoader.load(this, p.authorAvatar, av);
        hdr.addView(av, new LinearLayout.LayoutParams(UiUtils.dp(this, 36), UiUtils.dp(this, 36)));
        LinearLayout meta = new LinearLayout(this);
        meta.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams mLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        mLp.leftMargin = UiUtils.dp(this, 10);
        meta.addView(UiUtils.label(this, p.authorUsername.isEmpty() ? p.authorName : p.authorUsername, 13f, textPrimary(), true));
        String sub = p.audioLabel != null && !p.audioLabel.isEmpty() ? "♪ " + p.audioLabel : (p.location.isEmpty() ? Models.relTime(p.createdAt) : p.location);
        meta.addView(UiUtils.label(this, sub, 11f, textMuted(), false));
        hdr.addView(meta, mLp);
        if (store.isSignedIn() && !p.isSample && store.getUid().equals(p.ownerId)) {
            TextView del = UiUtils.label(this, "🗑", 15f, textMuted(), false);
            del.setPadding(UiUtils.dp(this, 8), UiUtils.dp(this, 4), UiUtils.dp(this, 4), UiUtils.dp(this, 4));
            del.setOnClickListener(v -> api.deleteDoc("posts", p.id, (ok, err) -> {
                if (ok) { Toast.makeText(this, "Post deleted.", Toast.LENGTH_SHORT).show(); refreshAllData(); }
                else Toast.makeText(this, "Delete failed: " + err, Toast.LENGTH_SHORT).show();
            }));
            hdr.addView(del);
        }
        card.addView(hdr);

        // Media body
        if ("text".equals(p.type)) {
            TextView tv = UiUtils.label(this, p.caption, 20f, Color.WHITE, true);
            tv.setGravity(Gravity.CENTER);
            tv.setPadding(UiUtils.dp(this, 24), UiUtils.dp(this, 56), UiUtils.dp(this, 24), UiUtils.dp(this, 56));
            tv.setBackground(UiUtils.gradientRect(
                Color.parseColor("#DB2777"), Color.parseColor("#9333EA"), Color.parseColor("#4338CA"), 0, this));
            card.addView(tv);
        } else {
            FrameLayout mediaWrap = new FrameLayout(this);
            ImageView iv = new ImageView(this);
            iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
            String imgSrc = p.mediaUrl;
            if (imgSrc != null && imgSrc.startsWith("raw://reel_")) {
                if (imgSrc.contains("coast")) imgSrc = "asset://coast.jpg";
                else if (imgSrc.contains("neon")) imgSrc = "asset://neon.jpg";
                else imgSrc = "asset://cafe.jpg";
            }
            MediaLoader.load(this, imgSrc, iv);
            mediaWrap.addView(iv, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, UiUtils.dp(this, 360)));
            if ("reel".equals(p.type)) {
                TextView play = UiUtils.label(this, "▶ Watch Reel", 12f, Color.WHITE, true);
                play.setBackground(UiUtils.roundRect(Color.parseColor("#AA000000"), 18, this));
                play.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 7), UiUtils.dp(this, 14), UiUtils.dp(this, 7));
                FrameLayout.LayoutParams pLp = new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                pLp.gravity = Gravity.END | Gravity.BOTTOM;
                pLp.rightMargin = UiUtils.dp(this, 12);
                pLp.bottomMargin = UiUtils.dp(this, 12);
                mediaWrap.addView(play, pLp);
                mediaWrap.setOnClickListener(v -> switchTab("reels"));
            }
            card.addView(mediaWrap);
        }

        // Actions
        LinearLayout acts = new LinearLayout(this);
        acts.setOrientation(LinearLayout.HORIZONTAL);
        acts.setGravity(Gravity.CENTER_VERTICAL);
        acts.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 8), UiUtils.dp(this, 12), UiUtils.dp(this, 4));
        TextView like = UiUtils.label(this, likedPostIds.contains(p.id) ? "❤️" : "🤍", 22f, textPrimary(), false);
        like.setPadding(0, 0, UiUtils.dp(this, 16), 0);
        like.setOnClickListener(v -> handleLike(p));
        TextView cmt = UiUtils.label(this, "💬", 21f, textPrimary(), false);
        cmt.setPadding(0, 0, UiUtils.dp(this, 16), 0);
        cmt.setOnClickListener(v -> openCommentsSheet(p));
        TextView rep = UiUtils.label(this, "🔁", 20f, textPrimary(), false);
        rep.setPadding(0, 0, UiUtils.dp(this, 16), 0);
        rep.setOnClickListener(v -> handleRepost(p));
        TextView sh = UiUtils.label(this, "✈", 20f, textPrimary(), false);
        sh.setOnClickListener(v -> sharePost(p));
        TextView save = UiUtils.label(this, savedPostIds.contains(p.id) ? "🔖" : "📑", 21f, textPrimary(), false);
        save.setOnClickListener(v -> handleBookmark(p));
        acts.addView(like);
        acts.addView(cmt);
        acts.addView(rep);
        acts.addView(sh);
        acts.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1f));
        acts.addView(save);
        card.addView(acts);

        if (!"text".equals(p.type)) {
            TextView cap = UiUtils.label(this, (p.authorUsername.isEmpty() ? p.authorName : p.authorUsername) + "  " + p.caption, 13f, textPrimary(), false);
            cap.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 2), UiUtils.dp(this, 12), UiUtils.dp(this, 6));
            card.addView(cap);
        }
        TextView time = UiUtils.label(this, Models.relTime(p.createdAt), 10f, textMuted(), false);
        time.setPadding(UiUtils.dp(this, 12), 0, UiUtils.dp(this, 12), UiUtils.dp(this, 10));
        card.addView(time);
        return card;
    }

    // ==================== REELS (REAL EXOPLAYER) ====================
    private View buildReelsView() {
        FrameLayout wrap = new FrameLayout(this);
        wrap.setBackgroundColor(Color.BLACK);

        reelsPager = new ViewPager2(this);
        reelsPager.setOrientation(ViewPager2.ORIENTATION_VERTICAL);
        reelsAdapter = new ReelsAdapter(this, new ReelsAdapter.ReelListener() {
            @Override public void onLike(Models.Post post) { handleLike(post); }
            @Override public void onComments(Models.Post post) { openCommentsSheet(post); }
            @Override public void onShare(Models.Post post) { sharePost(post); }
            @Override public void onSave(Models.Post post) { handleBookmark(post); }
            @Override public void onFollow(Models.Post post) { handleFollow(post.ownerId, post.authorName); }
            @Override public void onRepost(Models.Post post) { handleRepost(post); }
            @Override public void onRemix() { openStudio("reel"); }
        });
        reelsPager.setAdapter(reelsAdapter);
        reelsPager.registerOnPageChangeCallback(new ViewPager2.OnPageChangeCallback() {
            @Override public void onPageSelected(int pos) { reelsAdapter.setActivePosition(pos); }
        });
        wrap.addView(reelsPager, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Top overlay bar (+ | Reels | Friends | Mute)
        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);
        top.setGravity(Gravity.CENTER_VERTICAL);
        top.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 16), UiUtils.dp(this, 14), UiUtils.dp(this, 8));
        TextView addBtn = UiUtils.label(this, "+", 24f, Color.WHITE, true);
        addBtn.setGravity(Gravity.CENTER);
        addBtn.setBackground(UiUtils.circle(Color.parseColor("#66000000")));
        addBtn.setOnClickListener(v -> openStudio("reel"));
        top.addView(addBtn, new LinearLayout.LayoutParams(UiUtils.dp(this, 38), UiUtils.dp(this, 38)));

        LinearLayout center = new LinearLayout(this);
        center.setGravity(Gravity.CENTER);
        TextView allTv = UiUtils.label(this, "Reels ▾", 17f, Color.WHITE, true);
        TextView frTv = UiUtils.label(this, "   Friends", 17f, Color.parseColor("#CBD5E1"), false);
        allTv.setOnClickListener(v -> { reelsFilter = "all"; renderReels(); });
        frTv.setOnClickListener(v -> { reelsFilter = "friends"; renderReels(); });
        center.addView(allTv);
        center.addView(frTv);
        top.addView(center, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        reelsMuteBtn = UiUtils.label(this, "🔊", 18f, Color.WHITE, false);
        reelsMuteBtn.setGravity(Gravity.CENTER);
        reelsMuteBtn.setBackground(UiUtils.circle(Color.parseColor("#66000000")));
        reelsMuteBtn.setOnClickListener(v -> {
            reelsAdapter.setMuted(!reelsAdapter.isMuted());
            reelsMuteBtn.setText(reelsAdapter.isMuted() ? "🔇" : "🔊");
        });
        top.addView(reelsMuteBtn, new LinearLayout.LayoutParams(UiUtils.dp(this, 38), UiUtils.dp(this, 38)));
        wrap.addView(top);
        return wrap;
    }

    private void renderReels() {
        List<Models.Post> reels = new ArrayList<>();
        for (Models.Post p : allPosts) {
            if ("reel".equals(p.type)) {
                if ("friends".equals(reelsFilter)) {
                    if (followingUids.contains(p.ownerId) || (store.isSignedIn() && store.getUid().equals(p.ownerId))) {
                        reels.add(p);
                    }
                } else {
                    reels.add(p);
                }
            }
        }
        if (reels.isEmpty()) {
            for (Models.Post p : allPosts) if ("reel".equals(p.type)) reels.add(p);
        }
        reelsAdapter.setData(reels, likedPostIds, savedPostIds, followingUids);
        reelsAdapter.setScreenVisible("reels".equals(activeTab));
    }

    // ==================== EXPLORE & GROUPS ====================
    private View buildExploreView() {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 12), UiUtils.dp(this, 12), UiUtils.dp(this, 8));

        EditText search = new EditText(this);
        search.setHint("Search posts, #hashtags, or groups...");
        search.setHintTextColor(textMuted());
        search.setTextColor(textPrimary());
        search.setBackground(UiUtils.roundRectStroke(cardColor(), borderColor(), 1, 18, this));
        search.setPadding(UiUtils.dp(this, 16), UiUtils.dp(this, 10), UiUtils.dp(this, 16), UiUtils.dp(this, 10));
        search.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                exploreQuery = s.toString();
                renderExplore();
            }
            @Override public void afterTextChanged(Editable s) {}
        });
        wrap.addView(search);

        LinearLayout toggle = new LinearLayout(this);
        toggle.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams tLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tLp.topMargin = UiUtils.dp(this, 10);
        tLp.bottomMargin = UiUtils.dp(this, 10);
        TextView pBtn = UiUtils.label(this, "Explore Grid", 13f, Color.WHITE, true);
        pBtn.setGravity(Gravity.CENTER);
        pBtn.setBackground(UiUtils.roundRect(Color.parseColor("#4F46E5"), 16, this));
        pBtn.setPadding(0, UiUtils.dp(this, 9), 0, UiUtils.dp(this, 9));
        TextView gBtn = UiUtils.label(this, "Communities", 13f, textPrimary(), true);
        gBtn.setGravity(Gravity.CENTER);
        gBtn.setBackground(UiUtils.roundRect(cardColor(), 16, this));
        gBtn.setPadding(0, UiUtils.dp(this, 9), 0, UiUtils.dp(this, 9));
        pBtn.setOnClickListener(v -> {
            exploreMode = "posts";
            pBtn.setBackground(UiUtils.roundRect(Color.parseColor("#4F46E5"), 16, this));
            pBtn.setTextColor(Color.WHITE);
            gBtn.setBackground(UiUtils.roundRect(cardColor(), 16, this));
            gBtn.setTextColor(textPrimary());
            renderExplore();
        });
        gBtn.setOnClickListener(v -> {
            exploreMode = "groups";
            gBtn.setBackground(UiUtils.roundRect(Color.parseColor("#4F46E5"), 16, this));
            gBtn.setTextColor(Color.WHITE);
            pBtn.setBackground(UiUtils.roundRect(cardColor(), 16, this));
            pBtn.setTextColor(textPrimary());
            renderExplore();
        });
        LinearLayout.LayoutParams half = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        half.rightMargin = UiUtils.dp(this, 8);
        toggle.addView(pBtn, half);
        toggle.addView(gBtn, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        wrap.addView(toggle, tLp);

        ScrollView sv = new ScrollView(this);
        exploreList = new LinearLayout(this);
        exploreList.setOrientation(LinearLayout.VERTICAL);
        sv.addView(exploreList);
        wrap.addView(sv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        return wrap;
    }

    private void renderExplore() {
        exploreList.removeAllViews();
        String q = exploreQuery.trim().toLowerCase(Locale.US).replace("#", "");
        if ("groups".equals(exploreMode)) {
            for (Models.Group g : allGroups) {
                if (!q.isEmpty() && !g.name.toLowerCase(Locale.US).contains(q) && !g.description.toLowerCase(Locale.US).contains(q)) continue;
                LinearLayout row = new LinearLayout(this);
                row.setOrientation(LinearLayout.HORIZONTAL);
                row.setGravity(Gravity.CENTER_VERTICAL);
                row.setBackground(UiUtils.roundRectStroke(cardColor(), borderColor(), 1, 16, this));
                int p = UiUtils.dp(this, 10);
                row.setPadding(p, p, p, p);
                LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
                rLp.bottomMargin = UiUtils.dp(this, 10);
                ImageView iv = new ImageView(this);
                UiUtils.clipRound(iv, 12);
                MediaLoader.load(this, g.coverUrl, iv);
                row.addView(iv, new LinearLayout.LayoutParams(UiUtils.dp(this, 64), UiUtils.dp(this, 64)));
                LinearLayout m = new LinearLayout(this);
                m.setOrientation(LinearLayout.VERTICAL);
                LinearLayout.LayoutParams mLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
                mLp.leftMargin = UiUtils.dp(this, 12);
                m.addView(UiUtils.label(this, g.name, 14f, textPrimary(), true));
                m.addView(UiUtils.label(this, g.category + " · " + g.description, 11f, textMuted(), false));
                row.addView(m, mLp);
                boolean joined = joinedGroupIds.contains(g.id);
                TextView jb = UiUtils.label(this, joined ? "Joined" : "Join", 11f, joined ? textPrimary() : Color.WHITE, true);
                jb.setBackground(UiUtils.roundRect(joined ? borderColor() : Color.parseColor("#4F46E5"), 14, this));
                jb.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 6), UiUtils.dp(this, 12), UiUtils.dp(this, 6));
                jb.setOnClickListener(v -> {
                    if (joinedGroupIds.contains(g.id)) joinedGroupIds.remove(g.id);
                    else joinedGroupIds.add(g.id);
                    Toast.makeText(this, joinedGroupIds.contains(g.id) ? "Joined " + g.name : "Left " + g.name, Toast.LENGTH_SHORT).show();
                    renderExplore();
                });
                row.addView(jb);
                exploreList.addView(row, rLp);
            }
            return;
        }
        List<Models.Post> filtered = new ArrayList<>();
        for (Models.Post p : allPosts) {
            if (q.isEmpty() || p.caption.toLowerCase(Locale.US).contains(q) || p.authorName.toLowerCase(Locale.US).contains(q)) {
                filtered.add(p);
            }
        }
        for (int i = 0; i < filtered.size(); i += 2) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, UiUtils.dp(this, 180));
            rLp.bottomMargin = UiUtils.dp(this, 8);
            for (int j = 0; j < 2; j++) {
                if (i + j < filtered.size()) {
                    Models.Post p = filtered.get(i + j);
                    FrameLayout cell = new FrameLayout(this);
                    UiUtils.clipRound(cell, 14);
                    ImageView iv = new ImageView(this);
                    iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
                    String imgSrc = p.mediaUrl;
                    if (imgSrc != null && imgSrc.startsWith("raw://reel_")) {
                        if (imgSrc.contains("coast")) imgSrc = "asset://coast.jpg";
                        else if (imgSrc.contains("neon")) imgSrc = "asset://neon.jpg";
                        else imgSrc = "asset://cafe.jpg";
                    }
                    MediaLoader.load(this, imgSrc.isEmpty() ? "asset://siki-icon.jpg" : imgSrc, iv);
                    cell.addView(iv, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                    if ("reel".equals(p.type)) {
                        TextView badge = UiUtils.label(this, "▶", 12f, Color.WHITE, true);
                        badge.setBackground(UiUtils.circle(Color.parseColor("#88000000")));
                        badge.setGravity(Gravity.CENTER);
                        FrameLayout.LayoutParams bLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 26), UiUtils.dp(this, 26));
                        bLp.gravity = Gravity.END | Gravity.TOP;
                        bLp.topMargin = UiUtils.dp(this, 8);
                        bLp.rightMargin = UiUtils.dp(this, 8);
                        cell.addView(badge, bLp);
                    }
                    cell.setOnClickListener(v -> {
                        if ("reel".equals(p.type)) switchTab("reels");
                        else openCommentsSheet(p);
                    });
                    LinearLayout.LayoutParams clLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f);
                    if (j == 0) clLp.rightMargin = UiUtils.dp(this, 8);
                    row.addView(cell, clLp);
                } else {
                    row.addView(new View(this), new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f));
                }
            }
            exploreList.addView(row, rLp);
        }
    }

    // ==================== NOTIFICATIONS ====================
    private View buildNotifsView() {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 14), UiUtils.dp(this, 14), UiUtils.dp(this, 8));
        LinearLayout hdr = new LinearLayout(this);
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        TextView back = UiUtils.label(this, "←  ", 22f, textPrimary(), true);
        back.setOnClickListener(v -> switchTab("home"));
        hdr.addView(back);
        hdr.addView(UiUtils.label(this, "Activity", 20f, textPrimary(), true));
        wrap.addView(hdr);

        ScrollView sv = new ScrollView(this);
        notifsList = new LinearLayout(this);
        notifsList.setOrientation(LinearLayout.VERTICAL);
        notifsList.setPadding(0, UiUtils.dp(this, 12), 0, UiUtils.dp(this, 16));
        sv.addView(notifsList);
        wrap.addView(sv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        return wrap;
    }

    private void renderNotifs() {
        notifsList.removeAllViews();
        if (!store.isSignedIn()) {
            TextView tv = UiUtils.label(this, "Sign in on Profile to view your notifications.", 13f, textMuted(), false);
            tv.setGravity(Gravity.CENTER);
            tv.setPadding(0, UiUtils.dp(this, 48), 0, 0);
            notifsList.addView(tv);
            return;
        }
        if (myNotifs.isEmpty()) {
            TextView tv = UiUtils.label(this, "All caught up! No notifications yet.", 13f, textMuted(), false);
            tv.setGravity(Gravity.CENTER);
            tv.setPadding(0, UiUtils.dp(this, 48), 0, 0);
            notifsList.addView(tv);
            return;
        }
        for (Models.NotificationItem n : myNotifs) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setBackground(UiUtils.roundRect(n.read ? cardColor() : Color.parseColor("#1E293B"), 14, this));
            int p = UiUtils.dp(this, 12);
            row.setPadding(p, p, p, p);
            LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            rLp.bottomMargin = UiUtils.dp(this, 8);
            row.addView(UiUtils.label(this, n.actorName + " " + n.text, 13f, textPrimary(), !n.read),
                new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            row.setOnClickListener(v -> api.markNotificationRead(n.id, (ok, err) -> {
                if (ok) { n.read = true; renderNotifs(); }
            }));
            notifsList.addView(row, rLp);
        }
    }

    // ==================== PROFILE ====================
    private View buildProfileView() {
        ScrollView sv = new ScrollView(this);
        profileWrap = new LinearLayout(this);
        profileWrap.setOrientation(LinearLayout.VERTICAL);
        profileWrap.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 16), UiUtils.dp(this, 14), UiUtils.dp(this, 24));
        sv.addView(profileWrap);
        return sv;
    }

    private void renderProfile() {
        profileWrap.removeAllViews();
        if (!store.isSignedIn()) {
            LinearLayout box = new LinearLayout(this);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setGravity(Gravity.CENTER_HORIZONTAL);
            box.setBackground(UiUtils.roundRectStroke(cardColor(), borderColor(), 1, 22, this));
            int p = UiUtils.dp(this, 28);
            box.setPadding(p, p, p, p);
            ImageView icon = new ImageView(this);
            UiUtils.clipRound(icon, 20);
            MediaLoader.load(this, "asset://siki-icon.jpg", icon);
            box.addView(icon, new LinearLayout.LayoutParams(UiUtils.dp(this, 82), UiUtils.dp(this, 82)));
            TextView t = UiUtils.label(this, "Join Siki", 22f, textPrimary(), true);
            t.setPadding(0, UiUtils.dp(this, 14), 0, UiUtils.dp(this, 6));
            box.addView(t);
            TextView sub = UiUtils.label(this, "Sign in with Google for Stories, Camera Studio, Reels, Groups & live Sync.", 13f, textMuted(), false);
            sub.setGravity(Gravity.CENTER);
            box.addView(sub);
            TextView btn = UiUtils.label(this, "Sign in with Google", 15f, Color.WHITE, true);
            btn.setGravity(Gravity.CENTER);
            btn.setBackground(UiUtils.gradientRect(
                Color.parseColor("#4F46E5"), Color.parseColor("#7C3AED"), Color.parseColor("#DB2777"), 22, this));
            btn.setPadding(UiUtils.dp(this, 28), UiUtils.dp(this, 13), UiUtils.dp(this, 28), UiUtils.dp(this, 13));
            LinearLayout.LayoutParams bLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            bLp.topMargin = UiUtils.dp(this, 20);
            btn.setOnClickListener(v -> startGoogleSignIn());
            box.addView(btn, bLp);
            profileWrap.addView(box);
            return;
        }

        String name = myProfile != null ? myProfile.displayName : store.getDisplayName();
        String uname = myProfile != null ? myProfile.username : "member";
        String bio = myProfile != null ? myProfile.bio : "On Siki";
        String av = myProfile != null && !myProfile.avatarUrl.isEmpty() ? myProfile.avatarUrl : store.getPhotoUrl();

        LinearLayout headerCard = new LinearLayout(this);
        headerCard.setOrientation(LinearLayout.VERTICAL);
        headerCard.setBackground(UiUtils.roundRectStroke(cardColor(), borderColor(), 1, 22, this));
        int p = UiUtils.dp(this, 20);
        headerCard.setPadding(p, p, p, p);

        LinearLayout top = new LinearLayout(this);
        top.setGravity(Gravity.CENTER_VERTICAL);
        ImageView avIv = new ImageView(this);
        UiUtils.clipCircle(avIv);
        MediaLoader.load(this, av.isEmpty() ? "asset://siki-icon.jpg" : av, avIv);
        top.addView(avIv, new LinearLayout.LayoutParams(UiUtils.dp(this, 76), UiUtils.dp(this, 76)));
        LinearLayout meta = new LinearLayout(this);
        meta.setOrientation(LinearLayout.VERTICAL);
        LinearLayout.LayoutParams mLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        mLp.leftMargin = UiUtils.dp(this, 16);
        meta.addView(UiUtils.label(this, name, 20f, textPrimary(), true));
        meta.addView(UiUtils.label(this, "@" + uname, 12f, textMuted(), false));
        meta.addView(UiUtils.label(this, bio, 13f, textPrimary(), false));
        top.addView(meta, mLp);
        headerCard.addView(top);

        LinearLayout btnRow = new LinearLayout(this);
        btnRow.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams brLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        brLp.topMargin = UiUtils.dp(this, 16);
        TextView editBtn = UiUtils.label(this, "Edit Profile", 12f, Color.WHITE, true);
        editBtn.setGravity(Gravity.CENTER);
        editBtn.setBackground(UiUtils.roundRect(Color.parseColor("#4F46E5"), 14, this));
        editBtn.setPadding(0, UiUtils.dp(this, 10), 0, UiUtils.dp(this, 10));
        editBtn.setOnClickListener(v -> openEditProfileDialog());
        TextView outBtn = UiUtils.label(this, "Sign Out", 12f, textPrimary(), true);
        outBtn.setGravity(Gravity.CENTER);
        outBtn.setBackground(UiUtils.roundRectStroke(Color.TRANSPARENT, borderColor(), 1, 14, this));
        outBtn.setPadding(0, UiUtils.dp(this, 10), 0, UiUtils.dp(this, 10));
        outBtn.setOnClickListener(v -> {
            store.clearSession();
            myProfile = null;
            Toast.makeText(this, "Signed out.", Toast.LENGTH_SHORT).show();
            renderProfile();
        });
        LinearLayout.LayoutParams b1 = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        b1.rightMargin = UiUtils.dp(this, 8);
        btnRow.addView(editBtn, b1);
        btnRow.addView(outBtn, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        headerCard.addView(btnRow, brLp);
        profileWrap.addView(headerCard);

        TextView vLbl = UiUtils.label(this, "Siki Android v2.0.0 · CameraX · Media3 ExoPlayer", 11f, textMuted(), false);
        vLbl.setGravity(Gravity.CENTER);
        vLbl.setPadding(0, UiUtils.dp(this, 24), 0, 0);
        profileWrap.addView(vLbl);
    }

    // ==================== DIALOGS & ACTIONS ====================
    private void openStoryViewer(int startIdx) {
        if (allStories.isEmpty()) return;
        storyIdx = Math.max(0, Math.min(startIdx, allStories.size() - 1));
        if (storyDialog != null && storyDialog.isShowing()) storyDialog.dismiss();
        storyDialog = new Dialog(this, android.R.style.Theme_Black_NoTitleBar_Fullscreen);
        storyDialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        showCurrentStory();
        storyDialog.setOnDismissListener(d -> storyHandler.removeCallbacksAndMessages(null));
        storyDialog.show();
    }

    private void showCurrentStory() {
        storyHandler.removeCallbacksAndMessages(null);
        if (storyIdx < 0 || storyIdx >= allStories.size()) {
            if (storyDialog != null) storyDialog.dismiss();
            return;
        }
        Models.Story s = allStories.get(storyIdx);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        if (s.mediaUrl != null && !s.mediaUrl.isEmpty()) {
            ImageView iv = new ImageView(this);
            iv.setScaleType(ImageView.ScaleType.CENTER_CROP);
            MediaLoader.load(this, s.mediaUrl, iv);
            root.addView(iv, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        } else {
            root.setBackground(UiUtils.gradientRect(
                Color.parseColor("#F97316"), Color.parseColor("#EC4899"), Color.parseColor("#8B5CF6"), 0, this));
        }

        ProgressBar pb = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        pb.setMax(100);
        pb.setProgress(0);
        FrameLayout.LayoutParams pLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, UiUtils.dp(this, 4));
        pLp.setMargins(UiUtils.dp(this, 14), UiUtils.dp(this, 22), UiUtils.dp(this, 14), 0);
        root.addView(pb, pLp);

        LinearLayout hdr = new LinearLayout(this);
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        hdr.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 36), UiUtils.dp(this, 14), 0);
        hdr.addView(UiUtils.label(this, s.authorName + (!s.isPublic ? " · ★ Close Friends" : ""), 15f, Color.WHITE, true),
            new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        TextView close = UiUtils.label(this, "✕", 20f, Color.WHITE, true);
        close.setOnClickListener(v -> storyDialog.dismiss());
        hdr.addView(close);
        root.addView(hdr);

        if (s.caption != null && !s.caption.isEmpty()) {
            TextView cap = UiUtils.label(this, s.caption, 18f, Color.WHITE, true);
            cap.setGravity(Gravity.CENTER);
            cap.setPadding(UiUtils.dp(this, 24), UiUtils.dp(this, 16), UiUtils.dp(this, 24), UiUtils.dp(this, 44));
            FrameLayout.LayoutParams cLp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            cLp.gravity = Gravity.BOTTOM;
            root.addView(cap, cLp);
        }

        root.setOnClickListener(v -> {
            storyIdx++;
            showCurrentStory();
        });
        storyDialog.setContentView(root);

        final long start = System.currentTimeMillis();
        storyHandler.post(new Runnable() {
            @Override public void run() {
                long el = System.currentTimeMillis() - start;
                pb.setProgress((int) Math.min(100, (el * 100L) / 6000L));
                if (el >= 6000L) {
                    storyIdx++;
                    showCurrentStory();
                } else {
                    storyHandler.postDelayed(this, 80L);
                }
            }
        });
    }

    private void openCommentsSheet(Models.Post post) {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setPadding(UiUtils.dp(this, 16), UiUtils.dp(this, 12), UiUtils.dp(this, 16), UiUtils.dp(this, 12));
        LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        TextView loading = UiUtils.label(this, "Loading comments...", 12f, textMuted(), false);
        list.addView(loading);
        ScrollView sv = new ScrollView(this);
        sv.addView(list);
        wrap.addView(sv, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, UiUtils.dp(this, 220)));

        EditText input = new EditText(this);
        input.setHint("Add a comment...");
        wrap.addView(input);

        AlertDialog dlg = new AlertDialog.Builder(this)
            .setTitle("Comments")
            .setView(wrap)
            .setPositiveButton("Post", (d, w) -> {
                String txt = input.getText().toString().trim();
                if (txt.isEmpty()) return;
                if (post.isSample) {
                    Toast.makeText(this, "Publish or open a live post to save comments!", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (!store.isSignedIn() || myProfile == null) {
                    Toast.makeText(this, "Sign in with Google first!", Toast.LENGTH_SHORT).show();
                    return;
                }
                api.addComment(myProfile, post, txt, (ok, err) -> {
                    Toast.makeText(this, ok ? "Comment posted!" : "Failed: " + err, Toast.LENGTH_SHORT).show();
                });
            })
            .setNegativeButton("Close", null)
            .show();

        if (!post.isSample && store.isSignedIn()) {
            api.fetchComments(post.id, (cmts, err) -> {
                list.removeAllViews();
                if (cmts == null || cmts.isEmpty()) {
                    list.addView(UiUtils.label(this, "No comments yet — be the first!", 12f, textMuted(), false));
                } else {
                    for (Models.Comment c : cmts) {
                        TextView tv = UiUtils.label(this, c.authorName + ": " + c.text, 13f, textPrimary(), false);
                        tv.setPadding(0, UiUtils.dp(this, 6), 0, UiUtils.dp(this, 6));
                        list.addView(tv);
                    }
                }
            });
        } else {
            list.removeAllViews();
            list.addView(UiUtils.label(this, "Sample post — sign in & create a post for live comments!", 12f, textMuted(), false));
        }
    }

    private void openEditProfileDialog() {
        if (myProfile == null) return;
        pendingAvatarBitmap = null;
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(UiUtils.dp(this, 18), UiUtils.dp(this, 10), UiUtils.dp(this, 18), UiUtils.dp(this, 10));
        EditText nameEt = new EditText(this);
        nameEt.setHint("Display Name");
        nameEt.setText(myProfile.displayName);
        EditText userEt = new EditText(this);
        userEt.setHint("Username");
        userEt.setText(myProfile.username);
        EditText bioEt = new EditText(this);
        bioEt.setHint("Bio");
        bioEt.setText(myProfile.bio);
        TextView pickAv = UiUtils.label(this, "📷 Choose Avatar Photo", 13f, Color.parseColor("#4F46E5"), true);
        pickAv.setPadding(0, UiUtils.dp(this, 10), 0, UiUtils.dp(this, 6));
        pickAv.setOnClickListener(v -> avatarPickerLauncher.launch("image/*"));
        box.addView(nameEt);
        box.addView(userEt);
        box.addView(bioEt);
        box.addView(pickAv);

        new AlertDialog.Builder(this)
            .setTitle("Edit Profile")
            .setView(box)
            .setPositiveButton("Save", (d, w) -> {
                String n = nameEt.getText().toString().trim();
                String u = userEt.getText().toString().trim().toLowerCase(Locale.US).replaceAll("[^a-z0-9._]", "");
                if (n.isEmpty() || u.isEmpty()) {
                    Toast.makeText(this, "Name and username required.", Toast.LENGTH_SHORT).show();
                    return;
                }
                myProfile.displayName = n;
                myProfile.username = u;
                myProfile.bio = bioEt.getText().toString().trim();
                if (pendingAvatarBitmap != null) {
                    String data = MediaLoader.compressToDataUrl(pendingAvatarBitmap, 260, 140000);
                    if (!data.isEmpty()) myProfile.avatarUrl = data;
                }
                api.updateProfile(myProfile, (ok, err) -> {
                    Toast.makeText(this, ok ? "Profile saved!" : "Failed: " + err, Toast.LENGTH_SHORT).show();
                    renderProfile();
                });
            })
            .setNegativeButton("Cancel", null)
            .show();
    }

    private void handleLike(Models.Post p) {
        if (likedPostIds.contains(p.id)) likedPostIds.remove(p.id);
        else likedPostIds.add(p.id);
        if (!p.isSample && store.isSignedIn() && myProfile != null) {
            api.setReaction(myProfile, p, "love", (ok, err) -> {});
        }
        if ("home".equals(activeTab)) renderHome();
        else if ("reels".equals(activeTab)) renderReels();
    }

    private void handleBookmark(Models.Post p) {
        boolean save = !savedPostIds.contains(p.id);
        if (save) savedPostIds.add(p.id);
        else savedPostIds.remove(p.id);
        Toast.makeText(this, save ? "Saved!" : "Removed from saved", Toast.LENGTH_SHORT).show();
        if (!p.isSample && store.isSignedIn()) {
            api.toggleBookmark(store.getUid(), p.id, save, (ok, err) -> {});
        }
        if ("home".equals(activeTab)) renderHome();
        else if ("reels".equals(activeTab)) renderReels();
    }

    private void handleFollow(String targetUid, String targetName) {
        if (targetUid == null || targetUid.startsWith("sample-")) {
            Toast.makeText(this, "Sign in & open a live creator's Reel to follow!", Toast.LENGTH_SHORT).show();
            return;
        }
        if (!store.isSignedIn()) { startGoogleSignIn(); return; }
        boolean follow = !followingUids.contains(targetUid);
        if (follow) followingUids.add(targetUid);
        else followingUids.remove(targetUid);
        Toast.makeText(this, follow ? "Following " + targetName : "Unfollowed", Toast.LENGTH_SHORT).show();
        api.toggleFollow(store.getUid(), targetUid, follow, (ok, err) -> {});
        if ("reels".equals(activeTab)) renderReels();
    }

    private void handleRepost(Models.Post p) {
        if (!p.isPublic) {
            Toast.makeText(this, "Private posts cannot be reposted.", Toast.LENGTH_SHORT).show();
            return;
        }
        if (!store.isSignedIn() || myProfile == null) {
            startGoogleSignIn();
            return;
        }
        String safeMedia = p.mediaUrl == null ? "" : p.mediaUrl;
        if (safeMedia.startsWith("raw://reel_")) {
            if (safeMedia.contains("coast")) safeMedia = "/assets/coast.jpg";
            else if (safeMedia.contains("neon")) safeMedia = "/assets/neon.jpg";
            else safeMedia = "/assets/cafe.jpg";
        } else if (safeMedia.startsWith("asset://")) {
            safeMedia = "/assets/" + safeMedia.substring("asset://".length());
        }
        String cleanCap = p.caption == null ? "" : p.caption.replaceFirst("^(Reposted from @[a-zA-Z0-9._-]+:\\s*)+", "");
        String cap = "Reposted from @" + p.authorUsername + ": " + cleanCap;
        api.createPost(myProfile, p.type, cap, safeMedia, p.bgGradient, p.audioLabel, true, (ok, err) -> {
            Toast.makeText(this, ok ? "Reposted to your feed!" : "Failed: " + err, Toast.LENGTH_SHORT).show();
            if (ok) refreshAllData();
        });
    }

    private void sharePost(Models.Post p) {
        Intent sh = new Intent(Intent.ACTION_SEND);
        sh.setType("text/plain");
        sh.putExtra(Intent.EXTRA_TEXT, p.caption + "\n\nWatch on Siki: " + Models.WEB_APP_URL + "/?post=" + p.id);
        startActivity(Intent.createChooser(sh, "Share via"));
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (reelsAdapter != null) reelsAdapter.setScreenVisible(false);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (reelsAdapter != null && "reels".equals(activeTab)) reelsAdapter.setScreenVisible(true);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        storyHandler.removeCallbacksAndMessages(null);
        if (reelsAdapter != null) reelsAdapter.releaseAll();
    }
}
