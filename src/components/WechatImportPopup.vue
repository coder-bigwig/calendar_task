<script setup lang="ts">
import { ref, watch } from "vue";

const props = defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  (event: "close"): void;
  (event: "submit", value: string): void;
}>();

const value = ref("");
const error = ref("");

watch(
  () => props.visible,
  (visible) => {
    if (!visible) {
      return;
    }

    value.value = "";
    error.value = "";
  },
  { immediate: true }
);

const submit = () => {
  const text = value.value.trim();
  if (!text) {
    error.value = "Paste the WeChat CSV content first.";
    return;
  }

  emit("submit", text);
};
</script>

<template>
  <view v-if="visible" class="popup-mask" @tap="emit('close')">
    <view class="popup-sheet tall" @tap.stop>
      <text class="popup-title">Import WeChat Ledger</text>
      <text class="helper-text">
        Export the WeChat bill as CSV, then paste the raw content here. The importer only keeps successful expense rows.
      </text>
      <textarea
        v-model="value"
        class="popup-textarea"
        maxlength="-1"
        placeholder="Paste the original CSV text"
        placeholder-class="popup-placeholder"
      />
      <text v-if="error" class="error-text">{{ error }}</text>
      <view class="popup-actions">
        <view class="popup-btn secondary" @tap="emit('close')">
          <text class="secondary-text">Cancel</text>
        </view>
        <view class="popup-btn primary" @tap="submit">
          <text class="primary-text">Import</text>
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
  z-index: 50;
}

.popup-sheet {
  width: 100%;
  padding: 28rpx;
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
  border-top-left-radius: 52rpx;
  border-top-right-radius: 52rpx;
  border-top: 1px solid var(--line-soft);
  background: linear-gradient(180deg, #fffaf2 0%, #f5e5d2 100%);
}

.popup-sheet.tall {
  max-height: 92vh;
}

.popup-title {
  display: block;
  margin-bottom: 16rpx;
  color: var(--ink-main);
  font-size: 36rpx;
  font-weight: 800;
}

.helper-text {
  display: block;
  margin-bottom: 20rpx;
  color: var(--ink-soft);
  font-size: 24rpx;
  line-height: 1.6;
}

.popup-textarea {
  width: 100%;
  min-height: 380rpx;
  padding: 22rpx 24rpx;
  border: 1px solid var(--line-soft);
  border-radius: 24rpx;
  color: var(--ink-main);
  font-size: 24rpx;
  line-height: 1.5;
  background: rgba(255, 255, 255, 0.86);
}

.popup-placeholder {
  color: var(--ink-soft);
}

.error-text {
  display: block;
  margin-top: 16rpx;
  color: var(--accent-deep);
  font-size: 24rpx;
}

.popup-actions {
  display: flex;
  margin-top: 20rpx;
}

.popup-btn {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 84rpx;
  border-radius: 999rpx;
  border: 1px solid var(--line-soft);
}

.popup-btn + .popup-btn {
  margin-left: 20rpx;
}

.popup-btn.secondary {
  background: rgba(255, 250, 242, 0.95);
}

.popup-btn.primary {
  background: linear-gradient(135deg, var(--accent-main), #f08f67);
  border-color: var(--accent-deep);
}

.secondary-text {
  color: var(--ink-main);
  font-weight: 700;
}

.primary-text {
  color: #ffffff;
  font-weight: 800;
}
</style>
