package com.calendar.taskapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONException;
import org.json.JSONObject;

public class LedgerReminderReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) {
            return;
        }

        String draftId = intent.getStringExtra("draft_id");
        double amount = intent.getDoubleExtra("amount", 0);
        if (draftId == null || draftId.isEmpty() || amount <= 0) {
            return;
        }

        try {
            JSONObject payload = new JSONObject();
            payload.put("type", "ledger_reminder");
            payload.put("draftId", draftId);
            NativeNotificationHelper.showReminderNotification(context, payload.toString(), amount);
        } catch (JSONException ignored) {
        }
    }
}
