package com.siki.app;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

public class Models {
    public static final String FIREBASE_API_KEY = "AIzaSyCMY93iM_c3NzrURdVZgRjJuVtlA0puFiA";
    public static final String PROJECT_ID = "active-result-m3zd3";
    public static final String FIRESTORE_DB_ID = "vibesphere-db";
    public static final String WEB_APP_URL = "https://vibesphere-902972498607.asia-southeast1.run.app";

    public static class Post {
        public String id;
        public String ownerId;
        public String authorName;
        public String authorUsername;
        public String authorAvatar;
        public String type; // "photo" | "reel" | "text"
        public String caption;
        public String mediaUrl; // asset://..., raw://..., https://..., data:image/...
        public List<String> carousel = new ArrayList<>();
        public String bgGradient;
        public String audioLabel;
        public String location;
        public List<String> tags = new ArrayList<>();
        public String groupId;
        public String groupName;
        public boolean isPublic = true;
        public String createdAt;
        public boolean isSample = false;

        public Post(String id, String ownerId, String authorName, String authorUsername, String authorAvatar,
                    String type, String caption, String mediaUrl, String bgGradient, String audioLabel,
                    String location, List<String> tags, boolean isPublic, String createdAt, boolean isSample) {
            this.id = id;
            this.ownerId = ownerId;
            this.authorName = authorName;
            this.authorUsername = authorUsername;
            this.authorAvatar = authorAvatar;
            this.type = type;
            this.caption = caption;
            this.mediaUrl = mediaUrl;
            this.bgGradient = bgGradient;
            this.audioLabel = audioLabel;
            this.location = location;
            if (tags != null) this.tags = new ArrayList<>(tags);
            this.isPublic = isPublic;
            this.createdAt = createdAt;
            this.isSample = isSample;
        }
    }

    public static class Story {
        public String id;
        public String ownerId;
        public String authorName;
        public String authorUsername;
        public String authorAvatar;
        public String caption;
        public String mediaUrl;
        public String bgGradient;
        public boolean isPublic = true;
        public boolean isLive = false;
        public String createdAt;
        public boolean isSample = false;

        public Story(String id, String ownerId, String authorName, String authorUsername, String authorAvatar,
                     String caption, String mediaUrl, String bgGradient, boolean isPublic, boolean isLive,
                     String createdAt, boolean isSample) {
            this.id = id;
            this.ownerId = ownerId;
            this.authorName = authorName;
            this.authorUsername = authorUsername;
            this.authorAvatar = authorAvatar;
            this.caption = caption;
            this.mediaUrl = mediaUrl;
            this.bgGradient = bgGradient;
            this.isPublic = isPublic;
            this.isLive = isLive;
            this.createdAt = createdAt;
            this.isSample = isSample;
        }
    }

    public static class Group {
        public String id;
        public String ownerId;
        public String name;
        public String description;
        public String category;
        public String coverUrl;
        public boolean isPublic = true;
        public boolean isSample = false;

        public Group(String id, String ownerId, String name, String description, String category,
                     String coverUrl, boolean isPublic, boolean isSample) {
            this.id = id;
            this.ownerId = ownerId;
            this.name = name;
            this.description = description;
            this.category = category;
            this.coverUrl = coverUrl;
            this.isPublic = isPublic;
            this.isSample = isSample;
        }
    }

    public static class Profile {
        public String uid;
        public String displayName;
        public String username;
        public String bio;
        public String avatarUrl;
        public String coverUrl;
        public String location;
        public String website;
        public boolean isPublic = true;

        public Profile(String uid, String displayName, String username, String bio,
                       String avatarUrl, String coverUrl, String location, String website) {
            this.uid = uid;
            this.displayName = displayName;
            this.username = username;
            this.bio = bio;
            this.avatarUrl = avatarUrl;
            this.coverUrl = coverUrl;
            this.location = location;
            this.website = website;
        }
    }

    public static class Comment {
        public String id;
        public String postId;
        public String postOwnerId;
        public String ownerId;
        public String authorName;
        public String authorUsername;
        public String authorAvatar;
        public String text;
        public String createdAt;

        public Comment(String id, String postId, String postOwnerId, String ownerId,
                       String authorName, String authorUsername, String authorAvatar,
                       String text, String createdAt) {
            this.id = id;
            this.postId = postId;
            this.postOwnerId = postOwnerId;
            this.ownerId = ownerId;
            this.authorName = authorName;
            this.authorUsername = authorUsername;
            this.authorAvatar = authorAvatar;
            this.text = text;
            this.createdAt = createdAt;
        }
    }

    public static class Reaction {
        public String id;
        public String postId;
        public String ownerId;
        public String type;

        public Reaction(String id, String postId, String ownerId, String type) {
            this.id = id;
            this.postId = postId;
            this.ownerId = ownerId;
            this.type = type;
        }
    }

    public static class MessageItem {
        public String id;
        public String conversationId;
        public String ownerId;
        public String recipientId;
        public String text;
        public String createdAt;

        public MessageItem(String id, String conversationId, String ownerId, String recipientId,
                           String text, String createdAt) {
            this.id = id;
            this.conversationId = conversationId;
            this.ownerId = ownerId;
            this.recipientId = recipientId;
            this.text = text;
            this.createdAt = createdAt;
        }
    }

    public static class NotificationItem {
        public String id;
        public String ownerId;
        public String actorName;
        public String actorAvatar;
        public String type;
        public String text;
        public boolean read;
        public String createdAt;

        public NotificationItem(String id, String ownerId, String actorName, String actorAvatar,
                                String type, String text, boolean read, String createdAt) {
            this.id = id;
            this.ownerId = ownerId;
            this.actorName = actorName;
            this.actorAvatar = actorAvatar;
            this.type = type;
            this.text = text;
            this.read = read;
            this.createdAt = createdAt;
        }
    }

    public static class AudioTrack {
        public String id;
        public String title;
        public String artist;
        public String mood;
        public String rawName; // res/raw name without ext
        public String coverAsset;

        public AudioTrack(String id, String title, String artist, String mood, String rawName, String coverAsset) {
            this.id = id;
            this.title = title;
            this.artist = artist;
            this.mood = mood;
            this.rawName = rawName;
            this.coverAsset = coverAsset;
        }
    }

    public static class TemplateItem {
        public String id;
        public String title;
        public String subtitle;
        public String author;
        public String coverAsset;
        public String overlayText;
        public String audioId;
        public String sticker;

        public TemplateItem(String id, String title, String subtitle, String author,
                            String coverAsset, String overlayText, String audioId, String sticker) {
            this.id = id;
            this.title = title;
            this.subtitle = subtitle;
            this.author = author;
            this.coverAsset = coverAsset;
            this.overlayText = overlayText;
            this.audioId = audioId;
            this.sticker = sticker;
        }
    }

    public static final List<AudioTrack> AUDIO_TRACKS = Arrays.asList(
        new AudioTrack("shadow-bass", "Shadow Bass", "Siki Originals", "Night Bass", "track_shadow", "asset://neon.jpg"),
        new AudioTrack("golden-hour", "Golden Hour Vibes", "Siki Originals", "Warm Chill", "track_golden", "asset://cafe.jpg"),
        new AudioTrack("coastal-drift", "Coastal Drift", "Meera Sounds", "Breezy Lo-Fi", "track_coastal", "asset://coast.jpg"),
        new AudioTrack("midnight-pulse", "Midnight Pulse", "Kabir Beats", "Synthwave", "track_midnight", "asset://neon.jpg"),
        new AudioTrack("rooftop-glow", "Rooftop Glow", "Siki Originals", "Sunset Pop", "track_rooftop", "asset://cafe.jpg")
    );

    public static final List<TemplateItem> TEMPLATES = Arrays.asList(
        new TemplateItem("recap-2026", "favorites of 2026", "best moments", "siki.studio", "asset://cafe.jpg", "favorites of 2026", "golden-hour", "2026"),
        new TemplateItem("coastal-escape", "Weekend Escape", "road trip dump", "meera.wanders", "asset://coast.jpg", "Chasing sunsets", "coastal-drift", "VIBES"),
        new TemplateItem("neon-night", "City After Dark", "midnight reels", "kabir.frames", "asset://neon.jpg", "City lights", "shadow-bass", "MOOD"),
        new TemplateItem("chai-squad", "Squad Catchup", "golden hour", "aaravcaptures", "asset://cafe.jpg", "Best crew", "rooftop-glow", "LIVE")
    );

    public static List<Post> samplePosts() {
        List<Post> list = new ArrayList<>();
        Post p1 = new Post("sample-post-1", "sample-user-1", "Aarav Sharma", "aaravcaptures", "asset://siki-icon.jpg",
            "photo", "Golden hour coffee catch-ups hit differently when the whole squad is back in town! #weekend #friends #coffee",
            "asset://cafe.jpg", "", "Golden Hour Vibes · Siki Originals", "Bandra Rooftop, Mumbai",
            Arrays.asList("weekend", "friends", "coffee"), true, isoOffsetMinutes(-38), true);
        p1.carousel = Arrays.asList("asset://cafe.jpg", "asset://coast.jpg", "asset://neon.jpg");
        list.add(p1);

        list.add(new Post("sample-post-2", "sample-user-2", "Meera Nair", "meera.wanders", "asset://coast.jpg",
            "reel", "Chasing sunrise curves along the coast — turn the sound up and breathe it in! #travel #roadtrip #reels #sunrise",
            "raw://reel_coast", "", "Coastal Drift · Original Audio", "Highway 1 Vista",
            Arrays.asList("travel", "roadtrip", "reels", "sunrise"), true, isoOffsetMinutes(-95), true));

        list.add(new Post("sample-post-3", "sample-user-3", "Kabir Verma", "kabir.frames", "asset://neon.jpg",
            "reel", "Neon streets hit a whole different energy after rain. Tap sound for bass! #reels #night #street",
            "raw://reel_neon", "", "Shadow Bass · Siki Originals", "Tokyo Alley",
            Arrays.asList("reels", "night", "street"), true, isoOffsetMinutes(-140), true));

        list.add(new Post("sample-post-4", "sample-user-1", "Aarav Sharma", "aaravcaptures", "asset://siki-icon.jpg",
            "reel", "Best rooftop moments of 2026 in 10 seconds — save this template! #weekend #rooftop #2026",
            "raw://reel_cafe", "", "Golden Hour Vibes · Siki Originals", "Mumbai Skyline",
            Arrays.asList("weekend", "rooftop", "2026"), true, isoOffsetMinutes(-210), true));

        list.add(new Post("sample-post-5", "sample-user-3", "Kabir Verma", "kabir.frames", "",
            "text", "Small daily wins with good people beat every viral moment. Share one thing that made you smile today!",
            "", "linear-gradient(135deg, #db2777 0%, #9333ea 55%, #4338ca 100%)", "", "Bengaluru, IN",
            Arrays.asList("positivity", "dailyvibes"), true, isoOffsetMinutes(-280), true));

        list.add(new Post("sample-post-6", "sample-user-2", "Meera Nair", "meera.wanders", "asset://coast.jpg",
            "reel", "End of year recap — grateful for every mile and memory. #recap #2026 #reels",
            "raw://reel_recap", "", "Rooftop Glow · Siki Originals", "Goa Coastline",
            Arrays.asList("recap", "2026", "reels"), true, isoOffsetMinutes(-360), true));
        return list;
    }

    public static List<Story> sampleStories() {
        return Arrays.asList(
            new Story("sample-story-1", "sample-user-1", "Aarav", "aaravcaptures", "asset://cafe.jpg",
                "Rooftop sunset LIVE right now!", "asset://cafe.jpg", "", true, true, isoOffsetMinutes(-12), true),
            new Story("sample-story-2", "sample-user-2", "Meera", "meera.wanders", "asset://coast.jpg",
                "Close Friends sneak peek from the trip", "asset://coast.jpg", "", false, false, isoOffsetMinutes(-48), true),
            new Story("sample-story-3", "sample-user-3", "Kabir", "kabir.frames", "asset://neon.jpg",
                "Midnight city walk", "asset://neon.jpg", "", true, false, isoOffsetMinutes(-110), true),
            new Story("sample-story-4", "sample-user-1", "Siki", "siki.official", "asset://siki-icon.jpg",
                "Drop your favorite weekend track!", "", "linear-gradient(135deg, #f97316 0%, #ec4899 55%, #8b5cf6 100%)", true, false, isoOffsetMinutes(-190), true)
        );
    }

    public static List<Group> sampleGroups() {
        return Arrays.asList(
            new Group("sample-group-1", "sample-user-1", "Weekend Photographers",
                "Share street shots, rooftop sunsets, lighting tips, and photo walks across your city.",
                "Photography", "asset://neon.jpg", true, true),
            new Group("sample-group-2", "sample-user-2", "Road Trip & Travel Club",
                "Coastal routes, hidden cafes, sunrise viewpoints, and honest travel itineraries.",
                "Travel", "asset://coast.jpg", true, true),
            new Group("sample-group-3", "sample-user-3", "Builders & Creators Hub",
                "Daily wins, design feedback, creative reels, and connecting with makers worldwide.",
                "Lifestyle", "asset://cafe.jpg", true, true)
        );
    }

    public static String nowIso() {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
        return sdf.format(new Date());
    }

    public static String isoOffsetMinutes(int deltaMinutes) {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
        return sdf.format(new Date(System.currentTimeMillis() + deltaMinutes * 60_000L));
    }

    public static String relTime(String iso) {
        if (iso == null || iso.isEmpty()) return "now";
        String[] fmts = {"yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", "yyyy-MM-dd'T'HH:mm:ss'Z'"};
        Date d = null;
        for (String f : fmts) {
            try {
                SimpleDateFormat sdf = new SimpleDateFormat(f, Locale.US);
                sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
                d = sdf.parse(iso);
                if (d != null) break;
            } catch (ParseException ignored) {}
        }
        if (d == null) return "now";
        long s = Math.max(0, (System.currentTimeMillis() - d.getTime()) / 1000L);
        if (s < 60) return "Just now";
        if (s < 3600) return (s / 60) + "m";
        if (s < 86400) return (s / 3600) + "h";
        return (s / 86400) + "d";
    }

    public static boolean isVideoUrl(String u) {
        if (u == null) return false;
        if (u.startsWith("raw://reel_")) return true;
        String lower = u.toLowerCase(Locale.US);
        return lower.contains(".mp4") || lower.contains(".webm") || lower.contains(".m4v");
    }

    public static String extractFirstName(String full) {
        if (full == null || full.trim().isEmpty()) return "friend";
        return full.trim().split("\\s+")[0];
    }

    public static List<String> extractTags(String caption) {
        if (caption == null) return Collections.emptyList();
        List<String> out = new ArrayList<>();
        String[] words = caption.split("\\s+");
        for (String w : words) {
            if (w.startsWith("#") && w.length() >= 3) {
                String clean = w.substring(1).replaceAll("[^a-zA-Z0-9_]", "").toLowerCase(Locale.US);
                if (clean.length() >= 2 && clean.length() <= 24 && !out.contains(clean)) {
                    out.add(clean);
                    if (out.size() >= 10) break;
                }
            }
        }
        return out;
    }

    public static String fmtSec(long ms) {
        long sec = Math.max(0, ms / 1000L);
        return (sec / 60) + ":" + String.format(Locale.US, "%02d", sec % 60);
    }
}
