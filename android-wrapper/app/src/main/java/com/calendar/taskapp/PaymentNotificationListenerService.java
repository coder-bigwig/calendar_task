package com.calendar.taskapp;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.text.TextUtils;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class PaymentNotificationListenerService extends NotificationListenerService {
    private static final Pattern AMOUNT_PATTERN = Pattern.compile("[\\u00A5\\uFFE5]\\s*(\\d+(?:\\.\\d{1,2})?)");
    private static final Pattern MERCHANT_PATTERN = Pattern.compile(
            "(?:\\u6536\\u6b3e\\u65b9|\\u5546\\u6237|\\u5411)[:\\uff1a\\s]*([A-Za-z0-9\\u4E00-\\u9FFF\\-()\\uff08\\uff09\\u00B7\\s]{2,32})"
    );

    private static final String WECHAT_PACKAGE = "com.tencent.mm";
    private static final String PREFS_NAME = "calendar_payment_listener";
    private static final String KEY_LAST_SOURCE = "last_source_key";

    private static final String[] REQUIRED_KEYWORDS = {
            "\u5fae\u4fe1\u652f\u4ed8",
            "\u4ed8\u6b3e\u6210\u529f",
            "\u652f\u4ed8\u6210\u529f",
            "\u652f\u4ed8\u51ed\u8bc1",
            "\u6536\u6b3e\u65b9",
            "\u5546\u6237"
    };

    private static final String[] EXCLUDED_KEYWORDS = {
            "\u6536\u6b3e\u5230\u8d26",
            "\u5df2\u5b58\u5165\u96f6\u94b1",
            "\u7ea2\u5305",
            "\u8f6c\u8d26",
            "\u9000\u6b3e",
            "\u63d0\u73b0",
            "\u5145\u503c",
            "\u7406\u8d22\u901a",
            "\u4fe1\u7528\u5361\u8fd8\u6b3e"
    };

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || sbn.getNotification() == null || !WECHAT_PACKAGE.equals(sbn.getPackageName())) {
            return;
        }

        CharSequence title = sbn.getNotification().extras.getCharSequence("android.title");
        CharSequence text = sbn.getNotification().extras.getCharSequence("android.text");
        CharSequence bigText = sbn.getNotification().extras.getCharSequence("android.bigText");
        CharSequence subText = sbn.getNotification().extras.getCharSequence("android.subText");

        String combined = joinParts(title, text, bigText, subText);
        if (!isEligibleWechatPaymentNotification(combined)) {
            return;
        }

        Matcher amountMatcher = AMOUNT_PATTERN.matcher(combined);
        if (!amountMatcher.find()) {
            return;
        }

        double amount;
        try {
            amount = Double.parseDouble(amountMatcher.group(1));
        } catch (NumberFormatException error) {
            return;
        }

        if (amount <= 0) {
            return;
        }

        String sourceKey = sbn.getPackageName() + "|" + sbn.getPostTime() + "|" + amountMatcher.group(1) + "|" + combined.hashCode();
        String lastSourceKey = getSharedPreferences(PREFS_NAME, MODE_PRIVATE).getString(KEY_LAST_SOURCE, "");
        if (sourceKey.equals(lastSourceKey)) {
            return;
        }

        getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit().putString(KEY_LAST_SOURCE, sourceKey).apply();

        try {
            JSONObject payload = new JSONObject();
            payload.put("type", "payment_capture");
            payload.put("amount", amount);
            payload.put("occurredAt", sbn.getPostTime());
            payload.put("merchant", extractMerchant(combined, title));
            payload.put("sourceKey", sourceKey);
            NativePayloadStore.saveLaunchPayload(this, payload.toString());
            NativeNotificationHelper.showCaptureNotification(this, payload.toString(), amount);
            NativeNotificationHelper.openCaptureEntry(this, payload.toString());
        } catch (JSONException ignored) {
        }
    }

    private boolean isEligibleWechatPaymentNotification(String combined) {
        if (TextUtils.isEmpty(combined)) {
            return false;
        }

        boolean hasRequiredKeyword = false;
        for (String keyword : REQUIRED_KEYWORDS) {
            if (combined.contains(keyword)) {
                hasRequiredKeyword = true;
                break;
            }
        }

        if (!hasRequiredKeyword) {
            return false;
        }

        for (String keyword : EXCLUDED_KEYWORDS) {
            if (combined.contains(keyword)) {
                return false;
            }
        }

        return true;
    }

    private String extractMerchant(String combined, CharSequence title) {
        Matcher matcher = MERCHANT_PATTERN.matcher(combined);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }

        if (title != null) {
            String value = title.toString().trim();
            if (!value.isEmpty() && !value.contains("\u5fae\u4fe1")) {
                return value;
            }
        }

        return "";
    }

    private String joinParts(CharSequence... parts) {
        StringBuilder builder = new StringBuilder();
        for (CharSequence part : parts) {
            if (part == null) {
                continue;
            }

            String value = part.toString().trim();
            if (value.isEmpty()) {
                continue;
            }

            if (builder.length() > 0) {
                builder.append(' ');
            }
            builder.append(value);
        }
        return builder.toString();
    }
}
