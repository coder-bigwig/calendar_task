<script setup lang="ts">
import type { ExpenseSummary } from "@/types/task";

defineProps<{
  title: string;
  summary: ExpenseSummary;
  accentColor: string;
}>();

const formatAmount = (value: number) => `¥${value.toFixed(2)}`;
</script>

<template>
  <view class="summary-card" :style="{ '--accent-color': accentColor }">
    <view class="summary-kicker">Spending</view>
    <view class="summary-row">
      <text class="summary-title">{{ title }}</text>
      <text class="summary-total">{{ formatAmount(summary.totalAmount) }}</text>
    </view>
    <view class="summary-metrics">
      <view class="metric-pill">
        <text class="metric-value">{{ summary.entryCount }}</text>
        <text class="metric-label">Records</text>
      </view>
      <view class="metric-pill">
        <text class="metric-value">{{ formatAmount(summary.averageAmount) }}</text>
        <text class="metric-label">Average</text>
      </view>
      <view class="metric-pill">
        <text class="metric-value">{{ formatAmount(summary.maxAmount) }}</text>
        <text class="metric-label">Max</text>
      </view>
    </view>
    <text class="summary-meta">
      {{ summary.entryCount === 0 ? "No spending record in this range yet." : "Swipe the date to inspect another range." }}
    </text>
  </view>
</template>

<style scoped>
.summary-card {
  margin-bottom: 18rpx;
  padding: 24rpx 0 30rpx;
  border-bottom: 1px solid rgba(183, 142, 99, 0.24);
}

.summary-kicker {
  display: inline-flex;
  margin-bottom: 16rpx;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.8);
  color: var(--ink-main);
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
  text-transform: uppercase;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 18rpx;
  gap: 16rpx;
}

.summary-title {
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
}

.summary-total {
  color: var(--accent-color);
  font-size: 40rpx;
  font-weight: 800;
}

.summary-metrics {
  display: flex;
  gap: 14rpx;
  margin-top: 10rpx;
}

.metric-pill {
  flex: 1;
  min-width: 0;
  padding: 16rpx 18rpx;
  border-radius: 24rpx;
  background: rgba(255, 250, 242, 0.72);
}

.metric-value {
  display: block;
  color: var(--ink-main);
  font-size: 28rpx;
  font-weight: 800;
}

.metric-label {
  display: block;
  margin-top: 4rpx;
  color: var(--ink-soft);
  font-size: 20rpx;
}

.summary-meta {
  display: block;
  margin-top: 16rpx;
  color: var(--ink-soft);
  font-size: 24rpx;
}
</style>
