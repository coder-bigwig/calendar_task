package com.calendar.taskapp;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

final class NativeNotificationHelper {
    private static final String CAPTURE_CHANNEL_ID = "ledger_capture";
    private static final String REMINDER_CHANNEL_ID = "ledger_reminder";

    private NativeNotificationHelper() {
    }

    static void showCaptureNotification(Context context, String payloadJson, double amount) {
        ensureChannels(context);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification notification = buildNotification(
                context,
                CAPTURE_CHANNEL_ID,
                "微信支付已捕获",
                "点击处理 ¥" + String.format("%.2f", amount),
                buildLaunchIntent(context, payloadJson, "capture")
        );
        manager.notify(buildNotificationId("capture", payloadJson), notification);
    }

    static void showReminderNotification(Context context, String payloadJson, double amount) {
        ensureChannels(context);
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification notification = buildNotification(
                context,
                REMINDER_CHANNEL_ID,
                "记账提醒",
                "点击记录 ¥" + String.format("%.2f", amount),
                buildLaunchIntent(context, payloadJson, "reminder")
        );
        manager.notify(buildNotificationId("reminder", payloadJson), notification);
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
                NotificationManager.IMPORTANCE_DEFAULT
        );
        captureChannel.setDescription("WeChat payment capture notifications");

        NotificationChannel reminderChannel = new NotificationChannel(
                REMINDER_CHANNEL_ID,
                "Ledger Reminder",
                NotificationManager.IMPORTANCE_DEFAULT
        );
        reminderChannel.setDescription("Scheduled ledger reminders");

        manager.createNotificationChannel(captureChannel);
        manager.createNotificationChannel(reminderChannel);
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
                .setContentIntent(pendingIntent)
                .build();
    }
}
