package com.siki.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.ImageCaptureException;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;
import com.google.common.util.concurrent.ListenableFuture;
import java.io.File;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Full-screen native CameraX Studio (Story / Reel / Templates / Editor)
 * matching Siki's design with live camera preview, filters, audio preview,
 * layout collage, stickers, and direct Firestore publishing.
 */
public class StudioActivity extends AppCompatActivity {
    private SessionStore store;
    private ApiClient api;
    private PreviewView previewView;
    private View filterOverlay;
    private ImageView editorPreview;
    private FrameLayout cameraContainer;
    private FrameLayout editorContainer;
    private ScrollView templatesContainer;
    private TextView countdownTv, audioPillTv, tabStoryTv, tabReelTv, tabTplTv, overlayPreviewTv;
    private EditText captionEt;

    private ProcessCameraProvider cameraProvider;
    private ImageCapture imageCapture;
    private boolean useFrontCamera = false;
    private boolean flashOn = false;
    private int timerSec = 0;
    private String activeTab = "story"; // story | reel | templates
    private int filterIdx = 0;
    private int audioIdx = 0;
    private String overlayText = "";
    private Bitmap capturedBitmap = null;
    private final List<Bitmap> layoutBitmaps = new ArrayList<>();
    private boolean layoutMode = false;
    private CountDownTimer timer;
    private MediaPlayer audioPlayer;
    private boolean publishing = false;

    private final String[] FILTER_NAMES = {"Normal", "Warm", "Vivid", "Cool", "Dream", "Sunset"};
    private final int[] FILTER_TINTS = {
        Color.TRANSPARENT,
        Color.parseColor("#30FF9800"),
        Color.parseColor("#25EC4899"),
        Color.parseColor("#300EA5E9"),
        Color.parseColor("#308B5CF6"),
        Color.parseColor("#30F43F5E")
    };

    private ActivityResultLauncher<String> camPermLauncher;
    private ActivityResultLauncher<String> galleryLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        store = new SessionStore(this);
        api = new ApiClient(store);
        String startTab = getIntent().getStringExtra("tab");
        if (startTab != null && !startTab.isEmpty()) activeTab = startTab;

        camPermLauncher = registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
            if (granted) startCamera();
            else Toast.makeText(this, "Camera permission denied — use Gallery or Create!", Toast.LENGTH_SHORT).show();
        });

        galleryLauncher = registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
            if (uri == null) return;
            try (InputStream is = getContentResolver().openInputStream(uri)) {
                Bitmap bmp = BitmapFactory.decodeStream(is);
                if (bmp != null) {
                    if (layoutMode) {
                        layoutBitmaps.add(bmp);
                        Toast.makeText(this, "Added photo " + layoutBitmaps.size() + "/4", Toast.LENGTH_SHORT).show();
                        if (layoutBitmaps.size() >= 2) {
                            capturedBitmap = bakeCollage(layoutBitmaps);
                            if (layoutBitmaps.size() >= 4) openEditor();
                        }
                    } else {
                        capturedBitmap = bmp;
                        openEditor();
                    }
                }
            } catch (Exception e) {
                Toast.makeText(this, "Could not load photo.", Toast.LENGTH_SHORT).show();
            }
        });

        buildUi();
        switchTab(activeTab);
    }

    private void buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.BLACK);

        FrameLayout stage = new FrameLayout(this);
        root.addView(stage, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));

        // 1) Camera Screen
        cameraContainer = new FrameLayout(this);
        previewView = new PreviewView(this);
        cameraContainer.addView(previewView, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        filterOverlay = new View(this);
        cameraContainer.addView(filterOverlay, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Top controls
        LinearLayout topBar = new LinearLayout(this);
        topBar.setOrientation(LinearLayout.HORIZONTAL);
        topBar.setGravity(Gravity.CENTER_VERTICAL);
        topBar.setPadding(UiUtils.dp(this, 16), UiUtils.dp(this, 16), UiUtils.dp(this, 16), UiUtils.dp(this, 8));
        TextView closeBtn = roundIcon("✕", 20f);
        closeBtn.setOnClickListener(v -> finish());
        topBar.addView(closeBtn);
        topBar.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1f));
        TextView flashBtn = roundIcon("⚡", 16f);
        flashBtn.setOnClickListener(v -> {
            flashOn = !flashOn;
            flashBtn.setBackground(UiUtils.circle(flashOn ? Color.parseColor("#F59E0B") : Color.parseColor("#66000000")));
            Toast.makeText(this, flashOn ? "Flash ON" : "Flash OFF", Toast.LENGTH_SHORT).show();
        });
        topBar.addView(flashBtn);
        TextView timerBtn = roundIcon("⏱", 15f);
        LinearLayout.LayoutParams tLp = new LinearLayout.LayoutParams(UiUtils.dp(this, 40), UiUtils.dp(this, 40));
        tLp.leftMargin = UiUtils.dp(this, 8);
        timerBtn.setOnClickListener(v -> {
            timerSec = timerSec == 0 ? 3 : (timerSec == 3 ? 10 : 0);
            timerBtn.setText(timerSec == 0 ? "⏱" : timerSec + "s");
            timerBtn.setBackground(UiUtils.circle(timerSec > 0 ? Color.parseColor("#4F46E5") : Color.parseColor("#66000000")));
        });
        topBar.addView(timerBtn, tLp);
        cameraContainer.addView(topBar, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        // Left tool rail
        LinearLayout leftRail = new LinearLayout(this);
        leftRail.setOrientation(LinearLayout.VERTICAL);
        leftRail.addView(toolChip("Aa", "Create", v -> promptOverlayText()));
        leftRail.addView(toolChip("✨", "Effects", v -> cycleFilter()));
        leftRail.addView(toolChip("🎵", "Audio", v -> showAudioSheet()));
        leftRail.addView(toolChip("⊞", "Layout", v -> {
            layoutMode = !layoutMode;
            layoutBitmaps.clear();
            Toast.makeText(this, layoutMode ? "Layout ON: capture or pick 2–4 photos" : "Layout OFF", Toast.LENGTH_SHORT).show();
        }));
        FrameLayout.LayoutParams lrLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lrLp.gravity = Gravity.START | Gravity.CENTER_VERTICAL;
        lrLp.leftMargin = UiUtils.dp(this, 14);
        cameraContainer.addView(leftRail, lrLp);

        countdownTv = UiUtils.label(this, "", 84f, Color.WHITE, true);
        countdownTv.setGravity(Gravity.CENTER);
        countdownTv.setBackgroundColor(Color.parseColor("#66000000"));
        countdownTv.setVisibility(View.GONE);
        cameraContainer.addView(countdownTv, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        // Shutter button
        FrameLayout shutterRing = new FrameLayout(this);
        shutterRing.setBackground(UiUtils.roundRectStroke(Color.TRANSPARENT, Color.WHITE, 4, 40, this));
        View shutterCore = new View(this);
        shutterCore.setBackground(UiUtils.circle(Color.WHITE));
        FrameLayout.LayoutParams scLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 56), UiUtils.dp(this, 56));
        scLp.gravity = Gravity.CENTER;
        shutterRing.addView(shutterCore, scLp);
        shutterRing.setOnClickListener(v -> onShutter());
        FrameLayout.LayoutParams srLp = new FrameLayout.LayoutParams(UiUtils.dp(this, 74), UiUtils.dp(this, 74));
        srLp.gravity = Gravity.CENTER_HORIZONTAL | Gravity.BOTTOM;
        srLp.bottomMargin = UiUtils.dp(this, 24);
        cameraContainer.addView(shutterRing, srLp);
        stage.addView(cameraContainer);

        // 2) Templates Browser
        templatesContainer = new ScrollView(this);
        templatesContainer.setBackgroundColor(Color.parseColor("#0B0D12"));
        templatesContainer.setVisibility(View.GONE);
        buildTemplatesView();
        stage.addView(templatesContainer);

        // 3) Editor & Publish Screen
        editorContainer = new FrameLayout(this);
        editorContainer.setBackgroundColor(Color.parseColor("#111827"));
        editorContainer.setVisibility(View.GONE);
        editorPreview = new ImageView(this);
        editorPreview.setScaleType(ImageView.ScaleType.CENTER_CROP);
        editorContainer.addView(editorPreview, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        overlayPreviewTv = UiUtils.label(this, "", 24f, Color.WHITE, true);
        overlayPreviewTv.setGravity(Gravity.CENTER);
        overlayPreviewTv.setBackground(UiUtils.roundRect(Color.parseColor("#77000000"), 14, this));
        overlayPreviewTv.setPadding(UiUtils.dp(this, 16), UiUtils.dp(this, 10), UiUtils.dp(this, 16), UiUtils.dp(this, 10));
        overlayPreviewTv.setVisibility(View.GONE);
        FrameLayout.LayoutParams opLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        opLp.gravity = Gravity.CENTER;
        editorContainer.addView(overlayPreviewTv, opLp);

        LinearLayout edTop = new LinearLayout(this);
        edTop.setOrientation(LinearLayout.HORIZONTAL);
        edTop.setGravity(Gravity.CENTER_VERTICAL);
        edTop.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 14), UiUtils.dp(this, 14), UiUtils.dp(this, 8));
        TextView backBtn = roundIcon("←", 20f);
        backBtn.setOnClickListener(v -> switchTab(activeTab));
        edTop.addView(backBtn);
        audioPillTv = UiUtils.label(this, "🎵 " + Models.AUDIO_TRACKS.get(0).title, 12f, Color.WHITE, true);
        audioPillTv.setBackground(UiUtils.roundRect(Color.parseColor("#AA000000"), 20, this));
        audioPillTv.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 8), UiUtils.dp(this, 14), UiUtils.dp(this, 8));
        LinearLayout.LayoutParams apLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        apLp.leftMargin = UiUtils.dp(this, 16);
        audioPillTv.setOnClickListener(v -> showAudioSheet());
        edTop.addView(audioPillTv, apLp);
        edTop.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1f));
        TextView textBtn = roundIcon("Aa", 15f);
        textBtn.setOnClickListener(v -> promptOverlayText());
        edTop.addView(textBtn);
        editorContainer.addView(edTop, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));

        LinearLayout edBottom = new LinearLayout(this);
        edBottom.setOrientation(LinearLayout.VERTICAL);
        edBottom.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 8), UiUtils.dp(this, 12), UiUtils.dp(this, 14));
        edBottom.setBackgroundColor(Color.parseColor("#99000000"));
        captionEt = new EditText(this);
        captionEt.setHint("Add a caption...");
        captionEt.setHintTextColor(Color.parseColor("#CBD5E1"));
        captionEt.setTextColor(Color.WHITE);
        captionEt.setBackground(UiUtils.roundRect(Color.parseColor("#55FFFFFF"), 16, this));
        captionEt.setPadding(UiUtils.dp(this, 14), UiUtils.dp(this, 10), UiUtils.dp(this, 14), UiUtils.dp(this, 10));
        edBottom.addView(captionEt);

        LinearLayout pubRow = new LinearLayout(this);
        pubRow.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams prLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        prLp.topMargin = UiUtils.dp(this, 10);
        TextView pubStory = UiUtils.label(this, "Your story", 13f, Color.WHITE, true);
        pubStory.setGravity(Gravity.CENTER);
        pubStory.setBackground(UiUtils.roundRect(Color.parseColor("#33FFFFFF"), 24, this));
        pubStory.setPadding(0, UiUtils.dp(this, 12), 0, UiUtils.dp(this, 12));
        pubStory.setOnClickListener(v -> publish(activeTab.equals("reel") ? "reel" : "story", true));
        TextView pubCf = UiUtils.label(this, "★ Close Friends", 13f, Color.WHITE, true);
        pubCf.setGravity(Gravity.CENTER);
        pubCf.setBackground(UiUtils.roundRect(Color.parseColor("#10B981"), 24, this));
        pubCf.setPadding(0, UiUtils.dp(this, 12), 0, UiUtils.dp(this, 12));
        pubCf.setOnClickListener(v -> publish(activeTab.equals("reel") ? "reel" : "story", false));
        LinearLayout.LayoutParams b1 = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        b1.rightMargin = UiUtils.dp(this, 8);
        pubRow.addView(pubStory, b1);
        pubRow.addView(pubCf, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        edBottom.addView(pubRow, prLp);

        FrameLayout.LayoutParams ebLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        ebLp.gravity = Gravity.BOTTOM;
        editorContainer.addView(edBottom, ebLp);
        stage.addView(editorContainer);

        // Footer tabs (Gallery | STORY | REEL | TEMPLATES | Flip)
        LinearLayout footer = new LinearLayout(this);
        footer.setOrientation(LinearLayout.HORIZONTAL);
        footer.setGravity(Gravity.CENTER_VERTICAL);
        footer.setBackgroundColor(Color.BLACK);
        footer.setPadding(UiUtils.dp(this, 16), UiUtils.dp(this, 14), UiUtils.dp(this, 16), UiUtils.dp(this, 18));

        TextView galBtn = roundIcon("🖼", 18f);
        galBtn.setOnClickListener(v -> galleryLauncher.launch("image/*"));
        footer.addView(galBtn);

        LinearLayout tabs = new LinearLayout(this);
        tabs.setGravity(Gravity.CENTER);
        tabStoryTv = UiUtils.label(this, "STORY", 12f, Color.WHITE, true);
        tabReelTv = UiUtils.label(this, "REEL", 12f, Color.GRAY, true);
        tabTplTv = UiUtils.label(this, "TEMPLATES", 12f, Color.GRAY, true);
        int tp = UiUtils.dp(this, 10);
        tabStoryTv.setPadding(tp, 0, tp, 0);
        tabReelTv.setPadding(tp, 0, tp, 0);
        tabTplTv.setPadding(tp, 0, tp, 0);
        tabStoryTv.setOnClickListener(v -> switchTab("story"));
        tabReelTv.setOnClickListener(v -> switchTab("reel"));
        tabTplTv.setOnClickListener(v -> switchTab("templates"));
        tabs.addView(tabStoryTv);
        tabs.addView(tabReelTv);
        tabs.addView(tabTplTv);
        footer.addView(tabs, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

        TextView flipBtn = roundIcon("🔄", 18f);
        flipBtn.setOnClickListener(v -> {
            useFrontCamera = !useFrontCamera;
            startCamera();
        });
        footer.addView(flipBtn);
        root.addView(footer);
        setContentView(root);
    }

    private void buildTemplatesView() {
        templatesContainer.removeAllViews();
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setPadding(UiUtils.dp(this, 16), UiUtils.dp(this, 16), UiUtils.dp(this, 16), UiUtils.dp(this, 24));

        LinearLayout hdr = new LinearLayout(this);
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        TextView closeBtn = roundIcon("✕", 18f);
        closeBtn.setOnClickListener(v -> finish());
        hdr.addView(closeBtn);
        TextView title = UiUtils.label(this, "  Templates", 20f, Color.WHITE, true);
        hdr.addView(title);
        wrap.addView(hdr);

        Set<String> saved = store.getSavedTemplates();
        for (Models.TemplateItem t : Models.TEMPLATES) {
            LinearLayout card = new LinearLayout(this);
            card.setOrientation(LinearLayout.HORIZONTAL);
            card.setGravity(Gravity.CENTER_VERTICAL);
            card.setBackground(UiUtils.roundRect(Color.parseColor("#181C28"), 16, this));
            int p = UiUtils.dp(this, 12);
            card.setPadding(p, p, p, p);
            LinearLayout.LayoutParams cLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            cLp.topMargin = UiUtils.dp(this, 12);

            ImageView thumb = new ImageView(this);
            UiUtils.clipRound(thumb, 12);
            MediaLoader.load(this, t.coverAsset, thumb);
            card.addView(thumb, new LinearLayout.LayoutParams(UiUtils.dp(this, 70), UiUtils.dp(this, 96)));

            LinearLayout meta = new LinearLayout(this);
            meta.setOrientation(LinearLayout.VERTICAL);
            LinearLayout.LayoutParams mLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            mLp.leftMargin = UiUtils.dp(this, 14);
            meta.addView(UiUtils.label(this, t.title, 15f, Color.WHITE, true));
            meta.addView(UiUtils.label(this, t.subtitle + " · @" + t.author, 12f, Color.parseColor("#94A3B8"), false));
            TextView useBtn = UiUtils.label(this, "Use Template →", 12f, Color.WHITE, true);
            useBtn.setBackground(UiUtils.roundRect(Color.parseColor("#4F46E5"), 18, this));
            useBtn.setPadding(UiUtils.dp(this, 12), UiUtils.dp(this, 6), UiUtils.dp(this, 12), UiUtils.dp(this, 6));
            LinearLayout.LayoutParams uLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            uLp.topMargin = UiUtils.dp(this, 8);
            meta.addView(useBtn, uLp);
            card.addView(meta, mLp);

            TextView saveBtn = UiUtils.label(this, saved.contains(t.id) ? "🔖" : "📑", 22f, Color.WHITE, false);
            saveBtn.setPadding(UiUtils.dp(this, 10), UiUtils.dp(this, 10), UiUtils.dp(this, 6), UiUtils.dp(this, 10));
            saveBtn.setOnClickListener(v -> {
                store.toggleSavedTemplate(t.id);
                buildTemplatesView();
            });
            card.addView(saveBtn);

            card.setOnClickListener(v -> {
                activeTab = "reel";
                overlayText = t.overlayText;
                capturedBitmap = MediaLoader.decodeSource(this, t.coverAsset);
                for (int i = 0; i < Models.AUDIO_TRACKS.size(); i++) {
                    if (Models.AUDIO_TRACKS.get(i).id.equals(t.audioId)) audioIdx = i;
                }
                openEditor();
            });
            wrap.addView(card, cLp);
        }
        templatesContainer.addView(wrap);
    }

    private TextView roundIcon(String txt, float size) {
        TextView tv = UiUtils.label(this, txt, size, Color.WHITE, true);
        tv.setGravity(Gravity.CENTER);
        tv.setBackground(UiUtils.circle(Color.parseColor("#66000000")));
        tv.setLayoutParams(new LinearLayout.LayoutParams(UiUtils.dp(this, 40), UiUtils.dp(this, 40)));
        return tv;
    }

    private View toolChip(String icon, String name, View.OnClickListener click) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(0, UiUtils.dp(this, 8), 0, UiUtils.dp(this, 8));
        row.addView(roundIcon(icon, 16f));
        TextView lbl = UiUtils.label(this, "  " + name, 12f, Color.WHITE, true);
        row.addView(lbl);
        row.setOnClickListener(click);
        return row;
    }

    private void switchTab(String tab) {
        cancelCountdown();
        stopAudio();
        activeTab = tab;
        tabStoryTv.setTextColor("story".equals(tab) ? Color.WHITE : Color.GRAY);
        tabReelTv.setTextColor("reel".equals(tab) ? Color.WHITE : Color.GRAY);
        tabTplTv.setTextColor("templates".equals(tab) ? Color.WHITE : Color.GRAY);
        editorContainer.setVisibility(View.GONE);
        if ("templates".equals(tab)) {
            cameraContainer.setVisibility(View.GONE);
            templatesContainer.setVisibility(View.VISIBLE);
            buildTemplatesView();
        } else {
            templatesContainer.setVisibility(View.GONE);
            cameraContainer.setVisibility(View.VISIBLE);
            ensureCamera();
        }
    }

    private void ensureCamera() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            startCamera();
        } else {
            camPermLauncher.launch(Manifest.permission.CAMERA);
        }
    }

    private void startCamera() {
        ListenableFuture<ProcessCameraProvider> fut = ProcessCameraProvider.getInstance(this);
        fut.addListener(() -> {
            try {
                cameraProvider = fut.get();
                cameraProvider.unbindAll();
                Preview preview = new Preview.Builder().build();
                preview.setSurfaceProvider(previewView.getSurfaceProvider());
                imageCapture = new ImageCapture.Builder()
                    .setFlashMode(flashOn ? ImageCapture.FLASH_MODE_ON : ImageCapture.FLASH_MODE_OFF)
                    .build();
                CameraSelector selector = useFrontCamera
                    ? CameraSelector.DEFAULT_FRONT_CAMERA
                    : CameraSelector.DEFAULT_BACK_CAMERA;
                cameraProvider.bindToLifecycle(this, selector, preview, imageCapture);
            } catch (Exception ignored) {
                Toast.makeText(this, "Camera unavailable — pick from Gallery!", Toast.LENGTH_SHORT).show();
            }
        }, ContextCompat.getMainExecutor(this));
    }

    private void onShutter() {
        if (timerSec > 0) {
            cancelCountdown();
            countdownTv.setVisibility(View.VISIBLE);
            timer = new CountDownTimer(timerSec * 1000L, 1000L) {
                @Override public void onTick(long ms) { countdownTv.setText(String.valueOf((ms / 1000L) + 1)); }
                @Override public void onFinish() {
                    countdownTv.setVisibility(View.GONE);
                    captureNow();
                }
            }.start();
        } else {
            captureNow();
        }
    }

    private void cancelCountdown() {
        if (timer != null) {
            timer.cancel();
            timer = null;
        }
        if (countdownTv != null) countdownTv.setVisibility(View.GONE);
    }

    private void captureNow() {
        if (imageCapture == null) {
            capturedBitmap = MediaLoader.decodeSource(this, "asset://cafe.jpg");
            openEditor();
            return;
        }
        File out = new File(getCacheDir(), "siki_capture_" + System.currentTimeMillis() + ".jpg");
        ImageCapture.OutputFileOptions opts = new ImageCapture.OutputFileOptions.Builder(out).build();
        imageCapture.takePicture(opts, ContextCompat.getMainExecutor(this),
            new ImageCapture.OnImageSavedCallback() {
                @Override
                public void onImageSaved(@NonNull ImageCapture.OutputFileResults results) {
                    Bitmap bmp = BitmapFactory.decodeFile(out.getAbsolutePath());
                    if (bmp != null) {
                        if (layoutMode) {
                            layoutBitmaps.add(bmp);
                            Toast.makeText(StudioActivity.this, "Slot " + layoutBitmaps.size() + "/4 captured", Toast.LENGTH_SHORT).show();
                            if (layoutBitmaps.size() >= 2) {
                                capturedBitmap = bakeCollage(layoutBitmaps);
                                if (layoutBitmaps.size() >= 4) openEditor();
                            }
                        } else {
                            capturedBitmap = bmp;
                            openEditor();
                        }
                    }
                    out.delete();
                }
                @Override
                public void onError(@NonNull ImageCaptureException e) {
                    Toast.makeText(StudioActivity.this, "Capture failed: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
    }

    private Bitmap bakeCollage(List<Bitmap> bmps) {
        int W = 720, H = 1280;
        Bitmap out = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(out);
        c.drawColor(Color.WHITE);
        int n = Math.min(4, bmps.size());
        if (n == 2) {
            c.drawBitmap(bmps.get(0), null, new Rect(0, 0, W, H / 2 - 4), null);
            c.drawBitmap(bmps.get(1), null, new Rect(0, H / 2 + 4, W, H), null);
        } else {
            Rect[] cells = {
                new Rect(0, 0, W / 2 - 3, H / 2 - 3),
                new Rect(W / 2 + 3, 0, W, H / 2 - 3),
                new Rect(0, H / 2 + 3, W / 2 - 3, H),
                new Rect(W / 2 + 3, H / 2 + 3, W, H)
            };
            for (int i = 0; i < n; i++) c.drawBitmap(bmps.get(i), null, cells[i], null);
        }
        return out;
    }

    private void cycleFilter() {
        filterIdx = (filterIdx + 1) % FILTER_NAMES.length;
        filterOverlay.setBackgroundColor(FILTER_TINTS[filterIdx]);
        Toast.makeText(this, "Filter: " + FILTER_NAMES[filterIdx], Toast.LENGTH_SHORT).show();
    }

    private void promptOverlayText() {
        EditText et = new EditText(this);
        et.setText(overlayText);
        et.setHint("Type overlay text...");
        new AlertDialog.Builder(this)
            .setTitle("Overlay Text")
            .setView(et)
            .setPositiveButton("Done", (d, w) -> {
                overlayText = et.getText().toString().trim();
                overlayPreviewTv.setText(overlayText);
                overlayPreviewTv.setVisibility(overlayText.isEmpty() ? View.GONE : View.VISIBLE);
            })
            .setNegativeButton("Clear", (d, w) -> {
                overlayText = "";
                overlayPreviewTv.setVisibility(View.GONE);
            })
            .show();
    }

    private void showAudioSheet() {
        String[] titles = new String[Models.AUDIO_TRACKS.size()];
        for (int i = 0; i < titles.length; i++) {
            Models.AudioTrack t = Models.AUDIO_TRACKS.get(i);
            titles[i] = t.title + " · " + t.mood;
        }
        new AlertDialog.Builder(this)
            .setTitle("Select Audio")
            .setItems(titles, (d, which) -> {
                audioIdx = which;
                audioPillTv.setText("🎵 " + Models.AUDIO_TRACKS.get(audioIdx).title);
                playSelectedAudio();
            })
            .show();
    }

    private void playSelectedAudio() {
        stopAudio();
        Models.AudioTrack t = Models.AUDIO_TRACKS.get(audioIdx);
        int resId = getResources().getIdentifier(t.rawName, "raw", getPackageName());
        if (resId == 0) return;
        try {
            audioPlayer = MediaPlayer.create(this, resId);
            if (audioPlayer != null) {
                audioPlayer.setLooping(true);
                audioPlayer.start();
            }
        } catch (Exception ignored) {}
    }

    private void stopAudio() {
        if (audioPlayer != null) {
            try { audioPlayer.release(); } catch (Exception ignored) {}
            audioPlayer = null;
        }
    }

    private void openEditor() {
        cameraContainer.setVisibility(View.GONE);
        templatesContainer.setVisibility(View.GONE);
        editorContainer.setVisibility(View.VISIBLE);
        if (capturedBitmap != null) editorPreview.setImageBitmap(capturedBitmap);
        overlayPreviewTv.setText(overlayText);
        overlayPreviewTv.setVisibility(overlayText.isEmpty() ? View.GONE : View.VISIBLE);
        audioPillTv.setText("🎵 " + Models.AUDIO_TRACKS.get(audioIdx).title);
        playSelectedAudio();
    }

    private Bitmap bakeFinalBitmap() {
        Bitmap base = capturedBitmap != null ? capturedBitmap : MediaLoader.decodeSource(this, "asset://cafe.jpg");
        if (base == null) return null;
        Bitmap copy = base.copy(Bitmap.Config.ARGB_8888, true);
        Canvas c = new Canvas(copy);
        if (FILTER_TINTS[filterIdx] != Color.TRANSPARENT) {
            c.drawColor(FILTER_TINTS[filterIdx]);
        }
        if (overlayText != null && !overlayText.isEmpty()) {
            Paint bg = new Paint();
            bg.setColor(Color.parseColor("#88000000"));
            float cy = copy.getHeight() * 0.45f;
            c.drawRect(36, cy - 60, copy.getWidth() - 36, cy + 60, bg);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setColor(Color.WHITE);
            p.setTextAlign(Paint.Align.CENTER);
            p.setTextSize(Math.max(32f, copy.getWidth() * 0.065f));
            p.setFakeBoldText(true);
            c.drawText(overlayText, copy.getWidth() / 2f, cy + 16f, p);
        }
        return copy;
    }

    private void publish(String kind, boolean isPublic) {
        if (publishing) return;
        if (!store.isSignedIn()) {
            Toast.makeText(this, "Sign in with Google on Profile tab to publish!", Toast.LENGTH_LONG).show();
            return;
        }
        publishing = true;
        Toast.makeText(this, "Publishing...", Toast.LENGTH_SHORT).show();
        Bitmap baked = bakeFinalBitmap();
        String dataUrl = MediaLoader.compressToDataUrl(baked, 900, 440000);
        String cap = captionEt.getText().toString().trim();
        if (cap.isEmpty()) cap = overlayText.isEmpty() ? ("reel".equals(kind) ? "New reel on Siki" : "") : overlayText;
        final String finalCap = cap;
        final String audioLbl = Models.AUDIO_TRACKS.get(audioIdx).title + " · " + Models.AUDIO_TRACKS.get(audioIdx).artist;

        api.ensureProfile((me, err) -> {
            if (me == null) {
                publishing = false;
                Toast.makeText(this, "Could not verify profile: " + err, Toast.LENGTH_LONG).show();
                return;
            }
            if ("reel".equals(kind)) {
                api.createPost(me, "reel", finalCap, dataUrl, "", audioLbl, isPublic, (ok, perr) -> {
                    publishing = false;
                    if (ok) {
                        Toast.makeText(this, isPublic ? "Reel published!" : "Reel shared to Close Friends ★", Toast.LENGTH_SHORT).show();
                        setResult(RESULT_OK, new Intent().putExtra("published_tab", "reels"));
                        finish();
                    } else {
                        Toast.makeText(this, "Publish failed: " + perr, Toast.LENGTH_LONG).show();
                    }
                });
            } else {
                api.createStory(me, finalCap, dataUrl, "linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)", isPublic, (ok, serr) -> {
                    publishing = false;
                    if (ok) {
                        Toast.makeText(this, isPublic ? "Shared to Your story!" : "Shared to Close Friends ★", Toast.LENGTH_SHORT).show();
                        setResult(RESULT_OK, new Intent().putExtra("published_tab", "home"));
                        finish();
                    } else {
                        Toast.makeText(this, "Story failed: " + serr, Toast.LENGTH_LONG).show();
                    }
                });
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        cancelCountdown();
        stopAudio();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        cancelCountdown();
        stopAudio();
        if (cameraProvider != null) cameraProvider.unbindAll();
    }
}
