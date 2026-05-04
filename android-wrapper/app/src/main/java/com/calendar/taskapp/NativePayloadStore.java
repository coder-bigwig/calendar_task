package com.calendar.taskapp;

import android.content.Context;
import android.content.SharedPreferences;

final class NativePayloadStore {
    private static final String PREFS_NAME = "calendar_native_bridge";
    private static final String KEY_LAUNCH_PAYLOAD = "launch_payload";

    private NativePayloadStore() {
    }

    static void saveLaunchPayload(Context context, String payload) {
        SharedPreferences preferences = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        preferences.edit().putString(KEY_LAUNCH_PAYLOAD, payload).apply();
    }

    static String getLaunchPayload(Context context) {
        SharedPreferences preferences = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        return preferences.getString(KEY_LAUNCH_PAYLOAD, "");
    }

    static void clearLaunchPayload(Context context) {
        SharedPreferences preferences = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        preferences.edit().remove(KEY_LAUNCH_PAYLOAD).apply();
    }
}
