package com.calendar.taskapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

final class NativeNotificationHelper {
    private static final String CAPTURE_CHANNEL_ID = "ledger_capture_v3";
    private static final String REMINDER_CHANNEL_ID = "ledger_reminder";

    private NativeNotificationHelper() {
    }

    static void showCaptureNotification(Context context, String payloadJson, double amount) {
        ensureChannels(context);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification notification = buildNotification(
                context,
                CAPTURE_CHANNEL_ID,
                "\u5fae\u4fe1\u652f\u4ed8\u5df2\u6355\u83b7",
                "\u70b9\u51fb\u5904\u7406 \u00a5" + String.format("%.2f", amount),
                buildLaunchIntent(context, payloadJson, "capture")
        );
        if (manager != null) {
            manager.notify(buildNotificationId("capture", payloadJson), notification);
        }
    }

    static void showReminderNotification(Context context, String payloadJson, double amount) {
        ensureChannels(context);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification notification = buildNotification(
                context,
                REMINDER_CHANNEL_ID,
                "\u8bb0\u8d26\u63d0\u9192",
                "\u70b9\u51fb\u8bb0\u5f55 \u00a5" + String.format("%.2f", amount),
                buildLaunchIntent(context, payloadJson, "reminder")
        );
        if (manager != null) {
            manager.notify(buildNotificationId("reminder", payloadJson), notification);
        }
    }

    static void openCaptureEntry(Context context, String payloadJson) {
        try {
            Intent intent = new Intent(context, MainActivity.class);
            intent.setAction("com.calendar.taskapp.OPEN_CAPTURE_DIRECT");
            intent.putExtra("launch_payload", payloadJson);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            context.startActivity(intent);
        } catch (RuntimeException ignored) {
        }
    }

    private static PendingIntent buildLaunchIntent(Context context, String payloadJson, String tag) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction("com.calendar.taskapp.OPEN_" + tag.toUpperCase());
        intent.putExtra("launch_payload", payloadJson);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(
                context,
                buildNotificationId(tag, payloadJson),
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static int buildNotificationId(String prefix, String payloadJson) {
        return (prefix + "|" + payloadJson).hashCode();
    }

    private static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }

        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel captureChannel = new NotificationChannel(
                CAPTURE_CHANNEL_ID,
                "Ledger Capture",
                NotificationManager.IMPORTANCE_HIGH
        );
        captureChannel.setDescription("WeChat payment capture notifications");
        captureChannel.enableVibration(true);

        NotificationChannel reminderChannel = new NotificationChannel(
                REMINDER_CHANNEL_ID,
                "Ledger Reminder",
                NotificationManager.IMPORTANCE_DEFAULT
        );
        reminderChannel.setDescription("Scheduled ledger reminders");

        if (manager != null) {
            manager.createNotificationChannel(captureChannel);
            manager.createNotificationChannel(reminderChannel);
        }
    }

    private static Notification buildNotification(
            Context context,
            String channelId,
            String title,
            String text,
            PendingIntent pendingIntent
    ) {
        Notification.Builder builder =
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                        ? new Notification.Builder(context, channelId)
                        : new Notification.Builder(context);
        return builder
                .setSmallIcon(R.drawable.ic_launcher)
                .setContentTitle(title)
                .setContentText(text)
                .setAutoCancel(true)
                .setPriority(Notification.PRIORITY_HIGH)
                .setDefaults(Notification.DEFAULT_ALL)
                .setContentIntent(pendingIntent)
                .build();
    }
}
