<script setup lang="ts">
import dayjs from "dayjs";
import type { LedgerDraft } from "@/types/task";

defineProps<{
  visible: boolean;
  draft: LedgerDraft | null;
}>();

const emit = defineEmits<{
  (event: "close"): void;
  (event: "now"): void;
  (event: "later"): void;
  (event: "dismiss"): void;
}>();

const formatTime = (value?: string) => (value ? dayjs(value).format("YYYY-MM-DD HH:mm") : "");
</script>

<template>
  <view v-if="visible && draft" class="popup-mask" @tap="emit('close')">
    <view class="popup-sheet" @tap.stop>
      <text class="popup-title">WeChat Payment Captured</text>
      <text class="summary-line">Amount ¥{{ draft.amount.toFixed(2) }}</text>
      <text class="summary-line">Paid at {{ formatTime(draft.occurredAt) }}</text>
      <text v-if="draft.remindAt" class="summary-line">Reminder {{ formatTime(draft.remindAt) }}</text>

      <view class="popup-actions stack">
        <view class="popup-btn primary" @tap="emit('now')">
          <text class="primary-text">Record Now</text>
        </view>
        <view class="popup-btn secondary" @tap="emit('later')">
          <text class="secondary-text">Remind Me Later</text>
        </view>
        <view class="popup-btn tertiary" @tap="emit('dismiss')">
          <text class="secondary-text">Dismiss</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.popup-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: flex-end;
  background: rgba(12, 23, 40, 0.35);
  z-index: 52;
}

.popup-sheet {
  width: 100%;
  padding: 32rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
  border-top-left-radius: 52rpx;
  border-top-right-radius: 52rpx;
  border-top: 1px solid var(--line-soft);
  background: linear-gradient(180deg, #fffaf2 0%, #f5e5d2 100%);
}

.popup-title {
  display: block;
  margin-bottom: 16rpx;
  color: var(--ink-main);
  font-size: 36rpx;
  font-weight: 800;
}

.summary-line {
  display: block;
  margin-bottom: 10rpx;
  color: var(--ink-main);
  font-size: 25rpx;
}

.popup-actions.stack {
  display: block;
  margin-top: 28rpx;
}

.popup-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 84rpx;
  border-radius: 999rpx;
  border: 1px solid var(--line-soft);
}

.popup-btn + .popup-btn {
  margin-top: 16rpx;
}

.popup-btn.primary {
  background: linear-gradient(135deg, var(--accent-main), #f08f67);
  border-color: var(--accent-deep);
}

.popup-btn.secondary,
.popup-btn.tertiary {
  background: rgba(255, 250, 242, 0.95);
}

.primary-text {
  color: #ffffff;
  font-weight: 800;
}

.secondary-text {
  color: var(--ink-main);
  font-weight: 700;
}
</style>
