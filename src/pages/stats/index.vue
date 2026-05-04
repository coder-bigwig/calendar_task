<script setup lang="ts">
import AppTabBar from "@/components/AppTabBar.vue";
import ExpenseSummaryCard from "@/components/ExpenseSummaryCard.vue";
import RateSummaryCard from "@/components/RateSummaryCard.vue";
import { useStatsPage } from "@/composables/useStatsPage";

const { anchorDate, taskSummaries, expenseSummaries, spotlight, shiftAnchorDate } = useStatsPage();
let touchStartX = 0;
let touchStartY = 0;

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

  shiftAnchorDate(deltaX < 0 ? 1 : -1);
};
</script>

<template>
  <view class="page-shell">
    <view class="page-orb orb-a" />
    <view class="page-orb orb-b" />
    <scroll-view scroll-y class="page-scroll">
      <view class="page-content" @touchstart="onTouchStart" @touchend="onTouchEnd">
        <view class="date-nav">
          <text class="anchor-date">{{ anchorDate }}</text>
        </view>

        <view class="spotlight-card">
          <view class="spotlight-pill">
            <text class="spotlight-pill-label">Today</text>
          </view>
          <text class="spotlight-title">Status</text>
          <view class="spotlight-grid">
            <view class="spotlight-chip">
              <text class="spotlight-value">{{ spotlight.todayTaskCompleted }}/{{ spotlight.todayTaskTotal }}</text>
              <text class="spotlight-label">Tasks done</text>
            </view>
            <view class="spotlight-chip">
              <text class="spotlight-value">¥{{ spotlight.todayExpenseAmount.toFixed(2) }}</text>
              <text class="spotlight-label">Spent today</text>
            </view>
            <view class="spotlight-chip">
              <text class="spotlight-value">{{ spotlight.pendingLedgerDraftCount }}</text>
              <text class="spotlight-label">Pending ledger</text>
            </view>
          </view>
        </view>

        <RateSummaryCard title="Daily Completion Rate" :summary="taskSummaries.day" accent-color="#2E7BC2" />
        <RateSummaryCard title="Weekly Completion Rate" :summary="taskSummaries.week" accent-color="#3C9A72" />
        <RateSummaryCard title="Monthly Completion Rate" :summary="taskSummaries.month" accent-color="#D28B31" />

        <ExpenseSummaryCard title="Daily Spending" :summary="expenseSummaries.day" accent-color="#B95A3D" />
        <ExpenseSummaryCard title="Weekly Spending" :summary="expenseSummaries.week" accent-color="#4E7A5D" />
        <ExpenseSummaryCard title="Monthly Spending" :summary="expenseSummaries.month" accent-color="#B58B36" />
      </view>
    </scroll-view>

    <AppTabBar current="status" />
  </view>
</template>

<style scoped>
.page-shell {
  position: relative;
  min-height: 100vh;
  background: transparent;
}

.page-orb {
  position: fixed;
  border-radius: 999rpx;
  filter: blur(10rpx);
  opacity: 0.55;
  pointer-events: none;
}

.orb-a {
  top: 100rpx;
  right: -50rpx;
  width: 250rpx;
  height: 250rpx;
  background: rgba(111, 138, 88, 0.15);
}

.orb-b {
  left: -40rpx;
  top: 560rpx;
  width: 210rpx;
  height: 210rpx;
  background: rgba(197, 138, 44, 0.15);
}

.page-scroll {
  height: 100vh;
}

.page-content {
  padding: 28rpx;
  padding-bottom: 180rpx;
}

.date-nav {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 6rpx 0 18rpx;
}

.anchor-date {
  color: var(--ink-main);
  font-size: 28rpx;
  font-weight: 800;
}

.spotlight-card {
  margin-bottom: 22rpx;
  padding: 24rpx;
  border-radius: 30rpx;
  background: rgba(255, 250, 242, 0.62);
}

.spotlight-pill {
  display: inline-flex;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(46, 123, 194, 0.12);
}

.spotlight-pill-label {
  color: var(--ink-main);
  font-size: 18rpx;
  font-weight: 800;
  text-transform: uppercase;
}

.spotlight-title {
  display: block;
  margin-top: 16rpx;
  color: var(--ink-main);
  font-size: 34rpx;
  font-weight: 800;
}

.spotlight-grid {
  display: flex;
  flex-wrap: wrap;
  margin-top: 18rpx;
  gap: 14rpx;
}

.spotlight-chip {
  min-width: 200rpx;
  padding: 18rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.65);
}

.spotlight-value {
  display: block;
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
}

.spotlight-label {
  display: block;
  margin-top: 6rpx;
  color: var(--ink-soft);
  font-size: 20rpx;
}
</style>
