<script setup lang="ts">
import type { CompletionSummary } from "@/types/task";

defineProps<{
  title: string;
  summary: CompletionSummary;
  accentColor: string;
}>();
</script>

<template>
  <view class="rate-card" :style="{ '--accent-color': accentColor }">
    <view class="rate-kicker">Progress</view>
    <view class="rate-row">
      <text class="rate-title">{{ title }}</text>
      <text class="rate-percent">{{ summary.rate }}%</text>
    </view>
    <view class="rate-track">
      <view class="rate-fill" :style="{ width: `${summary.rate}%`, backgroundColor: accentColor }" />
    </view>
    <view class="rate-metrics">
      <view class="metric-pill">
        <text class="metric-value">{{ summary.completed }}</text>
        <text class="metric-label">Done</text>
      </view>
      <view class="metric-pill">
        <text class="metric-value">{{ summary.total }}</text>
        <text class="metric-label">Total</text>
      </view>
    </view>
    <text class="rate-meta">
      {{ summary.total === 0 ? "Nothing scheduled in this range yet." : "Keep the streak moving." }}
    </text>
  </view>
</template>

<style scoped>
.rate-card {
  margin-bottom: 18rpx;
  padding: 24rpx 0 30rpx;
  border-bottom: 1px solid rgba(183, 142, 99, 0.24);
  background: transparent;
}

.rate-kicker {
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

.rate-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.rate-title {
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
  max-width: 70%;
}

.rate-percent {
  color: var(--ink-main);
  font-size: 42rpx;
  font-weight: 800;
}

.rate-track {
  overflow: hidden;
  height: 22rpx;
  margin-top: 8rpx;
  border-radius: 999rpx;
  background: rgba(31, 42, 68, 0.08);
}

.rate-fill {
  height: 100%;
  border-radius: 999rpx;
}

.rate-metrics {
  display: flex;
  margin-top: 22rpx;
}

.metric-pill {
  min-width: 150rpx;
  padding: 16rpx 18rpx;
  border-radius: 24rpx;
  background: rgba(255, 250, 242, 0.72);
}

.metric-pill + .metric-pill {
  margin-left: 14rpx;
}

.metric-value {
  display: block;
  color: var(--ink-main);
  font-size: 32rpx;
  font-weight: 800;
}

.metric-label {
  display: block;
  margin-top: 4rpx;
  color: var(--ink-soft);
  font-size: 20rpx;
  text-transform: uppercase;
}

.rate-meta {
  display: block;
  margin-top: 16rpx;
  color: var(--ink-soft);
  font-size: 24rpx;
}
</style>
