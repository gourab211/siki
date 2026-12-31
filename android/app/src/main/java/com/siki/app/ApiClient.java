package com.siki.app;

import android.os.Handler;
import android.os.Looper;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class ApiClient {
    public interface Callback<T> {
        void onResult(T value, String error);
    }

    private static final String BASE = "https://firestore.googleapis.com/v1/projects/"
        + Models.PROJECT_ID + "/databases/" + Models.FIRESTORE_DB_ID + "/documents";

    private final SessionStore store;
    private final ExecutorService exec = Executors.newFixedThreadPool(4);
    private final Handler main = new Handler(Looper.getMainLooper());

    public ApiClient(SessionStore store) {
        this.store = store;
    }

    private String ensureFreshToken() {
        if (!store.isSignedIn()) return "";
        if (System.currentTimeMillis() < store.getExpiresAtMs()) return store.getIdToken();
        String refresh = store.getRefreshToken();
        if (refresh == null || refresh.isEmpty()) return store.getIdToken();
        try {
            URL url = new URL("https://securetoken.googleapis.com/v1/token?key=" + Models.FIREBASE_API_KEY);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
            String body = "grant_type=refresh_token&refresh_token=" + java.net.URLEncoder.encode(refresh, "UTF-8");
            try (OutputStream os = conn.getOutputStream()) {
                os.write(body.getBytes(StandardCharsets.UTF_8));
            }
            if (conn.getResponseCode() == 200) {
                JSONObject json = new JSONObject(readStream(conn.getInputStream()));
                String idTok = json.optString("id_token", "");
                String refTok = json.optString("refresh_token", refresh);
                long exp = Long.parseLong(json.optString("expires_in", "3600"));
                if (!idTok.isEmpty()) {
                    store.updateTokens(idTok, refTok, exp);
                    return idTok;
                }
            }
        } catch (Exception ignored) {}
        return store.getIdToken();
    }

    private JSONObject request(String method, String urlStr, JSONObject body, boolean auth) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setRequestMethod(method);
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(12000);
        conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        if (auth) {
            String tok = ensureFreshToken();
            if (!tok.isEmpty()) conn.setRequestProperty("Authorization", "Bearer " + tok);
        }
        if (body != null) {
            conn.setDoOutput(true);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(body.toString().getBytes(StandardCharsets.UTF_8));
            }
        }
        int code = conn.getResponseCode();
        InputStream is = code >= 200 && code < 300 ? conn.getInputStream() : conn.getErrorStream();
        String txt = is != null ? readStream(is) : "{}";
        conn.disconnect();
        if (code < 200 || code >= 300) {
            throw new Exception("HTTP " + code + ": " + txt.substring(0, Math.min(180, txt.length())));
        }
        return txt.trim().isEmpty() ? new JSONObject() : new JSONObject(txt);
    }

    private String readStream(InputStream is) throws Exception {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }

    private JSONObject runQuery(String collectionId, String whereField, Object whereVal, boolean auth) throws Exception {
        JSONObject q = new JSONObject();
        JSONObject sq = new JSONObject();
        sq.put("from", new JSONArray().put(new JSONObject().put("collectionId", collectionId)));
        if (whereField != null) {
            JSONObject valObj = new JSONObject();
            if (whereVal instanceof Boolean) valObj.put("booleanValue", whereVal);
            else valObj.put("stringValue", String.valueOf(whereVal));
            sq.put("where", new JSONObject().put("fieldFilter", new JSONObject()
                .put("field", new JSONObject().put("fieldPath", whereField))
                .put("op", "EQUAL")
                .put("value", valObj)));
        }
        sq.put("limit", 60);
        q.put("structuredQuery", sq);
        JSONObject resp = new JSONObject();
        HttpURLConnection conn = (HttpURLConnection) new URL(BASE + ":runQuery").openConnection();
        conn.setRequestMethod("POST");
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(12000);
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        if (auth) {
            String tok = ensureFreshToken();
            if (!tok.isEmpty()) conn.setRequestProperty("Authorization", "Bearer " + tok);
        }
        try (OutputStream os = conn.getOutputStream()) {
            os.write(q.toString().getBytes(StandardCharsets.UTF_8));
        }
        int code = conn.getResponseCode();
        InputStream is = code >= 200 && code < 300 ? conn.getInputStream() : conn.getErrorStream();
        String txt = is != null ? readStream(is) : "[]";
        conn.disconnect();
        if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
        resp.put("items", new JSONArray(txt));
        return resp;
    }

    private String s(JSONObject f, String k) {
        JSONObject o = f.optJSONObject(k);
        return o == null ? "" : o.optString("stringValue", "");
    }

    private boolean b(JSONObject f, String k, boolean def) {
        JSONObject o = f.optJSONObject(k);
        return o == null ? def : o.optBoolean("booleanValue", def);
    }

    private List<String> strList(JSONObject f, String k) {
        List<String> out = new ArrayList<>();
        JSONObject o = f.optJSONObject(k);
        if (o == null) return out;
        JSONObject arr = o.optJSONObject("arrayValue");
        if (arr == null) return out;
        JSONArray vals = arr.optJSONArray("values");
        if (vals == null) return out;
        for (int i = 0; i < vals.length(); i++) {
            JSONObject item = vals.optJSONObject(i);
            if (item == null) continue;
            String v = item.optString("stringValue", "");
            if (!v.isEmpty()) out.add(v);
        }
        return out;
    }

    private String docId(String fullName) {
        int idx = fullName.lastIndexOf('/');
        return idx >= 0 ? fullName.substring(idx + 1) : fullName;
    }

    private JSONObject strField(String v) throws Exception {
        return new JSONObject().put("stringValue", v == null ? "" : v);
    }

    private JSONObject boolField(boolean v) throws Exception {
        return new JSONObject().put("booleanValue", v);
    }

    private JSONObject arrField(List<String> list) throws Exception {
        JSONArray arr = new JSONArray();
        if (list != null) {
            for (String item : list) arr.put(strField(item));
        }
        return new JSONObject().put("arrayValue", new JSONObject().put("values", arr));
    }

    public void ensureProfile(Callback<Models.Profile> cb) {
        if (!store.isSignedIn()) {
            main.post(() -> cb.onResult(null, "Not signed in"));
            return;
        }
        exec.execute(() -> {
            try {
                String uid = store.getUid();
                try {
                    JSONObject doc = request("GET", BASE + "/profiles/" + uid, null, true);
                    JSONObject f = doc.getJSONObject("fields");
                    Models.Profile p = new Models.Profile(uid, s(f, "displayName"), s(f, "username"),
                        s(f, "bio"), s(f, "avatarUrl"), s(f, "coverUrl"), s(f, "location"), s(f, "website"));
                    main.post(() -> cb.onResult(p, null));
                    return;
                } catch (Exception notFound) {
                    if (!String.valueOf(notFound.getMessage()).contains("404")) throw notFound;
                }
                String now = Models.nowIso();
                String name = store.getDisplayName();
                if (name.length() > 80) name = name.substring(0, 80);
                String uname = name.toLowerCase().replaceAll("[^a-z0-9]", "");
                if (uname.length() > 18) uname = uname.substring(0, 18);
                if (uname.isEmpty()) uname = "member";
                uname += uid.substring(0, Math.min(4, uid.length())).toLowerCase();
                String avatar = store.getPhotoUrl();
                if (avatar.length() > 2000 || !avatar.startsWith("https://")) avatar = "";
                JSONObject fields = new JSONObject()
                    .put("uid", strField(uid))
                    .put("displayName", strField(name))
                    .put("username", strField(uname))
                    .put("bio", strField("New on Siki"))
                    .put("avatarUrl", strField(avatar))
                    .put("coverUrl", strField(""))
                    .put("location", strField(""))
                    .put("website", strField(""))
                    .put("isPublic", boolField(true))
                    .put("createdAt", strField(now))
                    .put("updatedAt", strField(now));
                request("PATCH", BASE + "/profiles/" + uid, new JSONObject().put("fields", fields), true);
                Models.Profile p = new Models.Profile(uid, name, uname, "New on Siki", avatar, "", "", "");
                main.post(() -> cb.onResult(p, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(null, e.getMessage()));
            }
        });
    }

    public void fetchPublicPosts(Callback<List<Models.Post>> cb) {
        exec.execute(() -> {
            try {
                JSONArray items = runQuery("posts", "isPublic", true, store.isSignedIn()).getJSONArray("items");
                List<Models.Post> out = parsePosts(items);
                if (store.isSignedIn()) {
                    try {
                        JSONArray mine = runQuery("posts", "ownerId", store.getUid(), true).getJSONArray("items");
                        mergePosts(out, parsePosts(mine));
                    } catch (Exception ignored) {}
                }
                Collections.sort(out, (a, b) -> String.valueOf(b.createdAt).compareTo(String.valueOf(a.createdAt)));
                main.post(() -> cb.onResult(out, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(new ArrayList<>(), e.getMessage()));
            }
        });
    }

    private List<Models.Post> parsePosts(JSONArray items) {
        List<Models.Post> out = new ArrayList<>();
        for (int i = 0; i < items.length(); i++) {
            JSONObject doc = items.optJSONObject(i).optJSONObject("document");
            if (doc == null) continue;
            JSONObject f = doc.optJSONObject("fields");
            if (f == null) continue;
            Models.Post p = new Models.Post(docId(doc.optString("name")), s(f, "ownerId"),
                s(f, "authorName"), s(f, "authorUsername"), s(f, "authorAvatar"),
                s(f, "type"), s(f, "caption"), s(f, "mediaUrl"), s(f, "bgGradient"),
                s(f, "audioLabel"), s(f, "location"), strList(f, "tags"),
                b(f, "isPublic", true), s(f, "createdAt"), false);
            p.groupId = s(f, "groupId");
            p.groupName = s(f, "groupName");
            out.add(p);
        }
        return out;
    }

    private void mergePosts(List<Models.Post> base, List<Models.Post> extra) {
        for (Models.Post p : extra) {
            boolean found = false;
            for (Models.Post b : base) {
                if (b.id.equals(p.id)) { found = true; break; }
            }
            if (!found) base.add(p);
        }
    }

    public void fetchPublicStories(Callback<List<Models.Story>> cb) {
        exec.execute(() -> {
            try {
                JSONArray items = runQuery("stories", "isPublic", true, store.isSignedIn()).getJSONArray("items");
                List<Models.Story> out = new ArrayList<>();
                for (int i = 0; i < items.length(); i++) {
                    JSONObject doc = items.optJSONObject(i).optJSONObject("document");
                    if (doc == null) continue;
                    JSONObject f = doc.optJSONObject("fields");
                    if (f == null) continue;
                    out.add(new Models.Story(docId(doc.optString("name")), s(f, "ownerId"),
                        s(f, "authorName"), s(f, "authorUsername"), s(f, "authorAvatar"),
                        s(f, "caption"), s(f, "mediaUrl"), s(f, "bgGradient"),
                        b(f, "isPublic", true), false, s(f, "createdAt"), false));
                }
                main.post(() -> cb.onResult(out, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(new ArrayList<>(), e.getMessage()));
            }
        });
    }

    public void fetchPublicGroups(Callback<List<Models.Group>> cb) {
        exec.execute(() -> {
            try {
                JSONArray items = runQuery("groups", "isPublic", true, store.isSignedIn()).getJSONArray("items");
                List<Models.Group> out = new ArrayList<>();
                for (int i = 0; i < items.length(); i++) {
                    JSONObject doc = items.optJSONObject(i).optJSONObject("document");
                    if (doc == null) continue;
                    JSONObject f = doc.optJSONObject("fields");
                    if (f == null) continue;
                    out.add(new Models.Group(docId(doc.optString("name")), s(f, "ownerId"),
                        s(f, "name"), s(f, "description"), s(f, "category"),
                        s(f, "coverUrl"), b(f, "isPublic", true), false));
                }
                main.post(() -> cb.onResult(out, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(new ArrayList<>(), e.getMessage()));
            }
        });
    }

    public void fetchProfiles(Callback<List<Models.Profile>> cb) {
        exec.execute(() -> {
            try {
                JSONArray items = runQuery("profiles", "isPublic", true, store.isSignedIn()).getJSONArray("items");
                List<Models.Profile> out = new ArrayList<>();
                for (int i = 0; i < items.length(); i++) {
                    JSONObject doc = items.optJSONObject(i).optJSONObject("document");
                    if (doc == null) continue;
                    JSONObject f = doc.optJSONObject("fields");
                    if (f == null) continue;
                    out.add(new Models.Profile(docId(doc.optString("name")), s(f, "displayName"),
                        s(f, "username"), s(f, "bio"), s(f, "avatarUrl"),
                        s(f, "coverUrl"), s(f, "location"), s(f, "website")));
                }
                main.post(() -> cb.onResult(out, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(new ArrayList<>(), e.getMessage()));
            }
        });
    }

    public void fetchComments(String postId, Callback<List<Models.Comment>> cb) {
        exec.execute(() -> {
            try {
                JSONArray items = runQuery("comments", "postId", postId, true).getJSONArray("items");
                List<Models.Comment> out = new ArrayList<>();
                for (int i = 0; i < items.length(); i++) {
                    JSONObject doc = items.optJSONObject(i).optJSONObject("document");
                    if (doc == null) continue;
                    JSONObject f = doc.optJSONObject("fields");
                    if (f == null) continue;
                    out.add(new Models.Comment(docId(doc.optString("name")), s(f, "postId"),
                        s(f, "postOwnerId"), s(f, "ownerId"), s(f, "authorName"),
                        s(f, "authorUsername"), s(f, "authorAvatar"), s(f, "text"), s(f, "createdAt")));
                }
                main.post(() -> cb.onResult(out, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(new ArrayList<>(), e.getMessage()));
            }
        });
    }

    public void fetchNotifications(Callback<List<Models.NotificationItem>> cb) {
        if (!store.isSignedIn()) {
            main.post(() -> cb.onResult(new ArrayList<>(), null));
            return;
        }
        exec.execute(() -> {
            try {
                JSONArray items = runQuery("notifications", "recipientUid", store.getUid(), true).getJSONArray("items");
                List<Models.NotificationItem> out = new ArrayList<>();
                for (int i = 0; i < items.length(); i++) {
                    JSONObject doc = items.optJSONObject(i).optJSONObject("document");
                    if (doc == null) continue;
                    JSONObject f = doc.optJSONObject("fields");
                    if (f == null) continue;
                    out.add(new Models.NotificationItem(docId(doc.optString("name")), s(f, "ownerId"),
                        s(f, "actorName"), s(f, "actorAvatar"), s(f, "type"),
                        s(f, "text"), b(f, "read", false), s(f, "createdAt")));
                }
                Collections.sort(out, (a, b) -> String.valueOf(b.createdAt).compareTo(String.valueOf(a.createdAt)));
                main.post(() -> cb.onResult(out, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(new ArrayList<>(), e.getMessage()));
            }
        });
    }

    public void createPost(Models.Profile me, String type, String caption, String mediaUrl,
                           String bgGradient, String audioLabel, boolean isPublic, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String now = Models.nowIso();
                JSONObject fields = new JSONObject()
                    .put("ownerId", strField(me.uid))
                    .put("authorName", strField(me.displayName))
                    .put("authorUsername", strField(me.username))
                    .put("authorAvatar", strField(me.avatarUrl == null ? "" : me.avatarUrl))
                    .put("type", strField(type))
                    .put("caption", strField(caption.length() > 2200 ? caption.substring(0, 2200) : caption))
                    .put("mediaUrl", strField("text".equals(type) ? "" : mediaUrl))
                    .put("bgGradient", strField("text".equals(type) ? bgGradient : ""))
                    .put("audioLabel", strField(audioLabel == null ? "" : audioLabel))
                    .put("location", strField(""))
                    .put("tags", arrField(Models.extractTags(caption)))
                    .put("groupId", strField(""))
                    .put("groupName", strField(""))
                    .put("isPublic", boolField(isPublic))
                    .put("createdAt", strField(now))
                    .put("updatedAt", strField(now));
                request("POST", BASE + "/posts", new JSONObject().put("fields", fields), true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void createStory(Models.Profile me, String caption, String mediaUrl, String bgGradient,
                            boolean isPublic, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String now = Models.nowIso();
                String exp = Models.isoOffsetMinutes(24 * 60);
                JSONObject fields = new JSONObject()
                    .put("ownerId", strField(me.uid))
                    .put("authorName", strField(me.displayName))
                    .put("authorUsername", strField(me.username))
                    .put("authorAvatar", strField(me.avatarUrl == null ? "" : me.avatarUrl))
                    .put("caption", strField(caption.length() > 240 ? caption.substring(0, 240) : caption))
                    .put("mediaUrl", strField(mediaUrl == null ? "" : mediaUrl))
                    .put("bgGradient", strField(mediaUrl == null || mediaUrl.isEmpty() ? bgGradient : ""))
                    .put("isPublic", boolField(isPublic))
                    .put("expiresAt", strField(exp))
                    .put("createdAt", strField(now));
                request("POST", BASE + "/stories", new JSONObject().put("fields", fields), true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void addComment(Models.Profile me, Models.Post post, String text, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String avatar = me.avatarUrl != null && !me.avatarUrl.startsWith("data:") ? me.avatarUrl : "";
                JSONObject fields = new JSONObject()
                    .put("postId", strField(post.id))
                    .put("postOwnerId", strField(post.ownerId))
                    .put("postIsPublic", boolField(post.isPublic))
                    .put("ownerId", strField(me.uid))
                    .put("authorName", strField(me.displayName))
                    .put("authorUsername", strField(me.username))
                    .put("authorAvatar", strField(avatar))
                    .put("text", strField(text.length() > 1000 ? text.substring(0, 1000) : text))
                    .put("createdAt", strField(Models.nowIso()));
                request("POST", BASE + "/comments", new JSONObject().put("fields", fields), true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void setReaction(Models.Profile me, Models.Post post, String type, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String id = post.id + "_" + me.uid;
                String avatar = me.avatarUrl != null && !me.avatarUrl.startsWith("data:") ? me.avatarUrl : "";
                JSONObject fields = new JSONObject()
                    .put("postId", strField(post.id))
                    .put("postOwnerId", strField(post.ownerId))
                    .put("postIsPublic", boolField(post.isPublic))
                    .put("ownerId", strField(me.uid))
                    .put("userName", strField(me.displayName))
                    .put("userAvatar", strField(avatar))
                    .put("type", strField(type))
                    .put("createdAt", strField(Models.nowIso()));
                request("PATCH", BASE + "/reactions/" + id, new JSONObject().put("fields", fields), true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void toggleBookmark(String uid, String postId, boolean save, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String id = uid + "_" + postId;
                if (save) {
                    JSONObject fields = new JSONObject()
                        .put("ownerId", strField(uid))
                        .put("postId", strField(postId))
                        .put("createdAt", strField(Models.nowIso()));
                    request("PATCH", BASE + "/bookmarks/" + id, new JSONObject().put("fields", fields), true);
                } else {
                    request("DELETE", BASE + "/bookmarks/" + id, null, true);
                }
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void toggleFollow(String uid, String targetUid, boolean follow, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String id = uid + "_" + targetUid;
                if (follow) {
                    JSONObject fields = new JSONObject()
                        .put("ownerId", strField(uid))
                        .put("targetUid", strField(targetUid))
                        .put("createdAt", strField(Models.nowIso()));
                    request("PATCH", BASE + "/follows/" + id, new JSONObject().put("fields", fields), true);
                } else {
                    request("DELETE", BASE + "/follows/" + id, null, true);
                }
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void deleteDoc(String collection, String docId, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                request("DELETE", BASE + "/" + collection + "/" + docId, null, true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void updateProfile(Models.Profile p, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                String mask = "updateMask.fieldPaths=displayName&updateMask.fieldPaths=username"
                    + "&updateMask.fieldPaths=bio&updateMask.fieldPaths=location"
                    + "&updateMask.fieldPaths=website&updateMask.fieldPaths=avatarUrl"
                    + "&updateMask.fieldPaths=coverUrl&updateMask.fieldPaths=updatedAt";
                JSONObject fields = new JSONObject()
                    .put("displayName", strField(p.displayName))
                    .put("username", strField(p.username))
                    .put("bio", strField(p.bio))
                    .put("location", strField(p.location))
                    .put("website", strField(p.website))
                    .put("avatarUrl", strField(p.avatarUrl == null ? "" : p.avatarUrl))
                    .put("coverUrl", strField(p.coverUrl == null ? "" : p.coverUrl))
                    .put("updatedAt", strField(Models.nowIso()));
                request("PATCH", BASE + "/profiles/" + p.uid + "?" + mask, new JSONObject().put("fields", fields), true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }

    public void markNotificationRead(String notifId, Callback<Boolean> cb) {
        exec.execute(() -> {
            try {
                JSONObject fields = new JSONObject().put("read", boolField(true));
                request("PATCH", BASE + "/notifications/" + notifId + "?updateMask.fieldPaths=read",
                    new JSONObject().put("fields", fields), true);
                main.post(() -> cb.onResult(true, null));
            } catch (Exception e) {
                main.post(() -> cb.onResult(false, e.getMessage()));
            }
        });
    }
}
