<script setup lang="ts">
import { computed } from "vue";
import type { Dayjs } from "dayjs";
import { getMonthMatrix, toDateKey } from "@/utils/date";

const props = withDefaults(
  defineProps<{
    month: Dayjs;
    selectedDate: string;
    markedDates?: Set<string>;
    multiSelectedDates?: Set<string>;
    showQuickActions?: boolean;
    selectionMode?: "single" | "multiple";
  }>(),
  {
    markedDates: () => new Set<string>(),
    multiSelectedDates: () => new Set<string>(),
    showQuickActions: false,
    selectionMode: "single"
  }
);

const emit = defineEmits<{
  (event: "change-month", value: Dayjs): void;
  (event: "select-date", value: string): void;
  (event: "toggle-date", value: string): void;
  (event: "today"): void;
  (event: "jump"): void;
}>();

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const todayKey = toDateKey(new Date());
const weeks = computed(() => getMonthMatrix(props.month));
const monthLabel = computed(() => props.month.format("MMMM YYYY"));
let touchStartX = 0;
let touchStartY = 0;

const getMetaLabel = (dateKey: string, isCurrentMonth: boolean) => {
  if (!isCurrentMonth) {
    return "";
  }

  if (dateKey === todayKey) {
    return "Today";
  }

  if (props.markedDates.has(dateKey)) {
    return "Spend";
  }

  return "";
};

const onSelect = (dateKey: string) => {
  if (props.selectionMode === "multiple") {
    emit("toggle-date", dateKey);
    return;
  }

  emit("select-date", dateKey);
};

const onTouchStart = (event: TouchEvent) => {
  const touch = event.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
};

const onTouchEnd = (event: TouchEvent) => {
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - touchStartX;
  const deltaY = touch.clientY - touchStartY;

  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) {
    return;
  }

  emit("change-month", props.month.add(deltaX < 0 ? 1 : -1, "month"));
};
</script>

<template>
  <view class="calendar-card" @touchstart="onTouchStart" @touchend="onTouchEnd">
    <view class="calendar-header">
      <text class="month-text">{{ monthLabel }}</text>
    </view>

    <view v-if="showQuickActions" class="quick-row">
      <view class="quick-btn" @tap="emit('today')">
        <text class="quick-text">Today</text>
      </view>
      <view class="quick-btn" @tap="emit('jump')">
        <text class="quick-text">Jump</text>
      </view>
    </view>

    <view class="week-row">
      <text v-for="weekday in weekdays" :key="weekday" class="weekday">
        {{ weekday }}
      </text>
    </view>

    <view
      v-for="(week, weekIndex) in weeks"
      :key="`${month.valueOf()}_${weekIndex}`"
      class="week-row"
    >
      <view
        v-for="day in week"
        :key="day.valueOf()"
        class="day-cell"
        :class="{
          active:
            selectionMode === 'multiple'
              ? multiSelectedDates.has(toDateKey(day.toDate()))
              : selectedDate === toDateKey(day.toDate()),
          today: toDateKey(day.toDate()) === todayKey
        }"
        @tap="onSelect(toDateKey(day.toDate()))"
      >
        <view class="day-main">
          <text
            class="day-text"
            :class="{
              muted: day.month() !== month.month(),
              active:
                selectionMode === 'multiple'
                  ? multiSelectedDates.has(toDateKey(day.toDate()))
                  : selectedDate === toDateKey(day.toDate())
            }"
          >
            {{ day.date() }}
          </text>
          <text
            class="day-meta"
            :class="{
              muted: day.month() !== month.month(),
              active:
                selectionMode === 'multiple'
                  ? multiSelectedDates.has(toDateKey(day.toDate()))
                  : selectedDate === toDateKey(day.toDate())
            }"
          >
            {{ getMetaLabel(toDateKey(day.toDate()), day.month() === month.month()) }}
          </text>
        </view>
        <view
          class="dot"
          :class="{
            visible: markedDates.has(toDateKey(day.toDate())),
            active:
              selectionMode === 'multiple'
                ? multiSelectedDates.has(toDateKey(day.toDate()))
                : selectedDate === toDateKey(day.toDate())
          }"
        />
      </view>
    </view>
  </view>
</template>

<style scoped>
.calendar-card {
  position: relative;
  padding: 22rpx 0 0;
  background: transparent;
}

.calendar-header,
.week-row,
.quick-row {
  display: flex;
  align-items: center;
}

.calendar-header {
  justify-content: center;
  margin-bottom: 22rpx;
  padding: 0 8rpx;
}

.month-text {
  color: var(--ink-main);
  font-size: 36rpx;
  font-weight: 800;
}

.quick-row {
  justify-content: center;
  margin-bottom: 20rpx;
}

.quick-btn {
  padding: 16rpx 24rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.88);
}

.quick-btn + .quick-btn {
  margin-left: 18rpx;
}

.quick-text {
  color: var(--ink-main);
  font-size: 24rpx;
  font-weight: 800;
}

.week-row {
  margin-bottom: 18rpx;
}

.weekday,
.day-cell {
  flex: 1;
}

.weekday {
  text-align: center;
  color: rgba(34, 35, 42, 0.9);
  font-size: 22rpx;
  font-weight: 700;
  letter-spacing: 2rpx;
}

.day-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-height: 112rpx;
  padding: 8rpx 0 6rpx;
  border-radius: 28rpx;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.day-cell.active {
  background: rgba(255, 250, 242, 0.72);
}

.day-cell.today {
  background: rgba(255, 250, 242, 0.44);
}

.day-cell.today.active {
  background: rgba(255, 250, 242, 0.78);
}

.day-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 78rpx;
}

.day-text {
  text-align: center;
  color: rgba(36, 38, 45, 0.45);
  font-size: 38rpx;
  line-height: 1.12;
  font-weight: 500;
}

.day-text.muted {
  color: rgba(36, 38, 45, 0.18);
}

.day-text.active {
  color: #12141a;
  font-weight: 800;
}

.day-meta {
  min-height: 26rpx;
  margin-top: 4rpx;
  text-align: center;
  color: rgba(36, 38, 45, 0.3);
  font-size: 20rpx;
  line-height: 1.1;
}

.day-meta.muted {
  color: rgba(36, 38, 45, 0.14);
}

.day-meta.active {
  position: relative;
  padding: 0 6rpx 4rpx;
  color: #12141a;
  font-weight: 700;
}

.day-meta.active::after {
  content: "";
  position: absolute;
  left: 4rpx;
  right: 4rpx;
  bottom: 0;
  height: 8rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ff5c45, #ff8c60);
  opacity: 0.9;
}

.dot {
  width: 10rpx;
  height: 10rpx;
  margin: 6rpx auto 0;
  border-radius: 999rpx;
  opacity: 0;
  background: rgba(36, 38, 45, 0.22);
}

.dot.visible {
  opacity: 1;
}

.dot.active {
  background: #ff7b57;
}
</style>
