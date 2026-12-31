package com.siki.app;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

public class SessionStore {
    private static final String PREF = "siki_native_prefs";
    private final SharedPreferences prefs;

    public SessionStore(Context ctx) {
        this.prefs = ctx.getApplicationContext().getSharedPreferences(PREF, Context.MODE_PRIVATE);
    }

    public boolean isSignedIn() {
        String uid = getUid();
        String tok = getIdToken();
        return uid != null && !uid.isEmpty() && tok != null && !tok.isEmpty();
    }

    public String getIdToken() { return prefs.getString("id_token", ""); }
    public String getRefreshToken() { return prefs.getString("refresh_token", ""); }
    public String getUid() { return prefs.getString("uid", ""); }
    public String getDisplayName() { return prefs.getString("display_name", "Siki Member"); }
    public String getEmail() { return prefs.getString("email", ""); }
    public String getPhotoUrl() { return prefs.getString("photo_url", ""); }
    public long getExpiresAtMs() { return prefs.getLong("expires_at_ms", 0L); }

    public void saveSession(String idToken, String refreshToken, String uid, String name, String email, String photo) {
        prefs.edit()
            .putString("id_token", idToken == null ? "" : idToken)
            .putString("refresh_token", refreshToken == null ? "" : refreshToken)
            .putString("uid", uid == null ? "" : uid)
            .putString("display_name", name == null || name.isEmpty() ? "Siki Member" : name)
            .putString("email", email == null ? "" : email)
            .putString("photo_url", photo == null ? "" : photo)
            .putLong("expires_at_ms", System.currentTimeMillis() + 55L * 60_000L)
            .apply();
    }

    public void updateTokens(String idToken, String refreshToken, long expiresInSec) {
        prefs.edit()
            .putString("id_token", idToken)
            .putString("refresh_token", refreshToken)
            .putLong("expires_at_ms", System.currentTimeMillis() + Math.max(60L, expiresInSec - 120L) * 1000L)
            .apply();
    }

    public void clearSession() {
        prefs.edit()
            .remove("id_token")
            .remove("refresh_token")
            .remove("uid")
            .remove("display_name")
            .remove("email")
            .remove("photo_url")
            .remove("expires_at_ms")
            .apply();
    }

    public String createAuthNonce() {
        String n = UUID.randomUUID().toString().replace("-", "");
        prefs.edit().putString("auth_nonce", n).apply();
        return n;
    }

    public String consumeAuthNonce() {
        String n = prefs.getString("auth_nonce", "");
        prefs.edit().remove("auth_nonce").apply();
        return n;
    }

    public boolean isDarkMode() {
        return prefs.getBoolean("dark_mode", true);
    }

    public void setDarkMode(boolean dark) {
        prefs.edit().putBoolean("dark_mode", dark).apply();
    }

    public Set<String> getSavedTemplates() {
        return new HashSet<>(prefs.getStringSet("saved_templates", new HashSet<>()));
    }

    public void toggleSavedTemplate(String id) {
        Set<String> set = getSavedTemplates();
        if (set.contains(id)) set.remove(id);
        else set.add(id);
        prefs.edit().putStringSet("saved_templates", set).apply();
    }
}
