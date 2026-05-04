<script setup lang="ts">
import dayjs, { type Dayjs } from "dayjs";
import { computed, ref, watch } from "vue";
import CalendarPanel from "@/components/CalendarPanel.vue";

const props = withDefaults(
  defineProps<{
    visible: boolean;
    markedDates?: Set<string>;
  }>(),
  {
    markedDates: () => new Set<string>()
  }
);

const emit = defineEmits<{
  (event: "close"): void;
  (event: "submit", payload: { title: string; dates: string[] }): void;
}>();

const title = ref("");
const month = ref(dayjs());
const selectedDates = ref<Set<string>>(new Set());

watch(
  () => props.visible,
  (visible) => {
    if (!visible) {
      return;
    }

    title.value = "";
    month.value = dayjs();
    selectedDates.value = new Set();
  },
  { immediate: true }
);

const selectedDateList = computed(() => [...selectedDates.value].sort());

const updateMonth = (value: Dayjs) => {
  month.value = value;
};

const toggleDate = (dateKey: string) => {
  const next = new Set(selectedDates.value);
  if (next.has(dateKey)) {
    next.delete(dateKey);
  } else {
    next.add(dateKey);
  }
  selectedDates.value = next;
};

const submit = () => {
  const safeTitle = title.value.trim();
  if (!safeTitle || selectedDateList.value.length === 0) {
    return;
  }

  emit("submit", {
    title: safeTitle,
    dates: selectedDateList.value
  });
};
</script>

<template>
  <view v-if="visible" class="popup-mask" @tap="emit('close')">
    <view class="popup-sheet tall" @tap.stop>
      <text class="popup-title">Create Long Task</text>
      <input
        v-model="title"
        class="popup-input"
        placeholder="Task title"
        placeholder-class="popup-placeholder"
      />
      <text class="helper-text">Select dates to import ({{ selectedDateList.length }})</text>

      <CalendarPanel
        :month="month"
        :selected-date="month.format('YYYY-MM-DD')"
        :marked-dates="markedDates"
        :multi-selected-dates="selectedDates"
        selection-mode="multiple"
        @change-month="updateMonth"
        @toggle-date="toggleDate"
      />

      <scroll-view scroll-y class="date-list">
        <view v-if="selectedDateList.length === 0" class="empty-date">
          <text>No date selected</text>
        </view>
        <view v-else class="date-chip-row">
          <view v-for="date in selectedDateList" :key="date" class="date-chip">
            <text class="date-chip-text">{{ date }}</text>
          </view>
        </view>
      </scroll-view>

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
  margin-bottom: 20rpx;
  color: var(--ink-main);
  font-size: 36rpx;
  font-weight: 800;
}

.popup-input {
  height: 88rpx;
  padding: 0 24rpx;
  border: 1px solid var(--line-soft);
  border-radius: 24rpx;
  color: var(--ink-main);
  font-size: 28rpx;
  background: rgba(255, 255, 255, 0.86);
}

.popup-placeholder {
  color: var(--ink-soft);
}

.helper-text {
  display: block;
  margin: 20rpx 0 16rpx;
  color: var(--ink-soft);
  font-size: 24rpx;
  font-weight: 700;
}

.date-list {
  max-height: 140rpx;
  margin-top: 20rpx;
}

.empty-date {
  color: var(--ink-soft);
  font-size: 24rpx;
}

.date-chip-row {
  display: flex;
  flex-wrap: wrap;
}

.date-chip {
  margin-right: 12rpx;
  margin-bottom: 12rpx;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  border: 1px solid var(--line-soft);
  background: rgba(255, 250, 242, 0.95);
}

.date-chip-text {
  color: var(--ink-main);
  font-size: 24rpx;
  font-weight: 700;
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
