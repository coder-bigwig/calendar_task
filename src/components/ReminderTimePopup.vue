<script setup lang="ts">
import { ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    visible: boolean;
    initialDate?: string;
    initialTime?: string;
  }>(),
  {
    initialDate: "",
    initialTime: ""
  }
);

const emit = defineEmits<{
  (event: "close"): void;
  (event: "submit", value: { date: string; time: string }): void;
}>();

const date = ref("");
const time = ref("");

watch(
  () => props.visible,
  (visible) => {
    if (!visible) {
      return;
    }

    date.value = props.initialDate;
    time.value = props.initialTime;
  },
  { immediate: true }
);
</script>

<template>
  <view v-if="visible" class="popup-mask" @tap="emit('close')">
    <view class="popup-sheet" @tap.stop>
      <text class="popup-title">Schedule Reminder</text>
      <picker mode="date" :value="date" @change="date = $event.detail.value">
        <view class="picker-input">
          <text>{{ date || "Select date" }}</text>
        </view>
      </picker>
      <picker mode="time" :value="time" @change="time = $event.detail.value">
        <view class="picker-input spaced">
          <text>{{ time || "Select time" }}</text>
        </view>
      </picker>
      <view class="popup-actions">
        <view class="popup-btn secondary" @tap="emit('close')">
          <text class="secondary-text">Cancel</text>
        </view>
        <view class="popup-btn primary" @tap="emit('submit', { date, time })">
          <text class="primary-text">Save</text>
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
  margin-bottom: 24rpx;
  color: var(--ink-main);
  font-size: 36rpx;
  font-weight: 800;
}

.picker-input {
  padding: 22rpx 24rpx;
  border: 1px solid var(--line-soft);
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.86);
  color: var(--ink-main);
  font-size: 28rpx;
}

.picker-input.spaced {
  margin-top: 16rpx;
}

.popup-actions {
  display: flex;
  margin-top: 28rpx;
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
