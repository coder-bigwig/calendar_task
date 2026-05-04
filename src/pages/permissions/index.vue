<script setup lang="ts">
import { usePermissionGuide } from "@/composables/usePermissionGuide";

const { items, allReady, refreshStatus } = usePermissionGuide();

const goBack = () => {
  uni.navigateBack({
    fail: () => {
      uni.reLaunch({ url: "/pages/ledger/index" });
    }
  });
};
</script>

<template>
  <view class="page-shell">
    <view class="page-orb orb-a" />
    <view class="page-orb orb-b" />
    <scroll-view scroll-y class="page-scroll">
      <view class="page-content">
        <view class="topbar">
          <view class="back-btn" @tap="goBack">
            <text class="back-text">Back</text>
          </view>
          <view class="refresh-btn" @tap="refreshStatus">
            <text class="refresh-text">Refresh</text>
          </view>
        </view>

        <view class="hero-card">
          <text class="hero-kicker">Android Setup</text>
          <text class="hero-title">Ledger Permissions</text>
          <text class="hero-text">
            Turn on all three items so WeChat payment notifications can be captured, and reminders can fire on time.
          </text>
          <view class="hero-badge" :class="{ ready: allReady }">
            <text class="hero-badge-text">{{ allReady ? "All Ready" : "Setup Needed" }}</text>
          </view>
        </view>

        <view v-for="item in items" :key="item.id" class="status-card">
          <view class="status-copy">
            <text class="status-title">{{ item.title }}</text>
            <text class="status-desc">{{ item.description }}</text>
          </view>
          <view class="status-foot">
            <view class="status-pill" :class="{ ready: item.ready }">
              <text class="status-pill-text">{{ item.ready ? "Enabled" : "Not Enabled" }}</text>
            </view>
            <view class="action-btn" :class="{ ready: item.ready }" @tap="item.action">
              <text class="action-text">{{ item.ready ? "Review" : item.actionText }}</text>
            </view>
          </view>
        </view>

        <view class="note-card">
          <text class="note-title">Notes</text>
          <text class="note-text">After changing a system setting, return here and tap Refresh once.</text>
          <text class="note-text">Some Android builds hide exact alarm permission inside Special app access.</text>
          <text class="note-text">If WeChat changes its notification wording, payment capture may need another rule update.</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped>
.page-shell {
  position: relative;
  min-height: 100vh;
}

.page-orb {
  position: fixed;
  border-radius: 999rpx;
  filter: blur(10rpx);
  opacity: 0.55;
  pointer-events: none;
}

.orb-a {
  top: 110rpx;
  right: -50rpx;
  width: 250rpx;
  height: 250rpx;
  background: rgba(46, 123, 194, 0.14);
}

.orb-b {
  left: -40rpx;
  top: 620rpx;
  width: 220rpx;
  height: 220rpx;
  background: rgba(111, 138, 88, 0.12);
}

.page-scroll {
  height: 100vh;
}

.page-content {
  padding: 28rpx;
  padding-bottom: 80rpx;
}

.topbar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.back-btn,
.refresh-btn {
  padding: 14rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.9);
}

.back-text,
.refresh-text {
  color: var(--ink-main);
  font-size: 24rpx;
  font-weight: 800;
}

.hero-card {
  padding: 28rpx;
  border-radius: 34rpx;
  background: rgba(255, 250, 242, 0.72);
}

.hero-kicker {
  display: inline-flex;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(46, 123, 194, 0.1);
  color: var(--ink-main);
  font-size: 18rpx;
  font-weight: 800;
  text-transform: uppercase;
}

.hero-title {
  display: block;
  margin-top: 18rpx;
  color: var(--ink-main);
  font-size: 42rpx;
  font-weight: 800;
}

.hero-text {
  display: block;
  margin-top: 14rpx;
  color: var(--ink-soft);
  font-size: 24rpx;
  line-height: 1.6;
}

.hero-badge {
  display: inline-flex;
  margin-top: 20rpx;
  padding: 12rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(223, 91, 67, 0.12);
}

.hero-badge.ready {
  background: rgba(111, 138, 88, 0.16);
}

.hero-badge-text {
  color: var(--ink-main);
  font-size: 22rpx;
  font-weight: 800;
}

.status-card,
.note-card {
  margin-top: 20rpx;
  padding: 24rpx;
  border-radius: 30rpx;
  background: rgba(255, 250, 242, 0.6);
}

.status-title,
.note-title {
  display: block;
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
}

.status-desc,
.note-text {
  display: block;
  margin-top: 12rpx;
  color: var(--ink-soft);
  font-size: 23rpx;
  line-height: 1.6;
}

.status-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 22rpx;
  gap: 16rpx;
}

.status-pill {
  padding: 10rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(223, 91, 67, 0.12);
}

.status-pill.ready {
  background: rgba(111, 138, 88, 0.16);
}

.status-pill-text {
  color: var(--ink-main);
  font-size: 20rpx;
  font-weight: 800;
}

.action-btn {
  min-width: 180rpx;
  padding: 18rpx 24rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, var(--accent-main), #ef8a62);
}

.action-btn.ready {
  background: rgba(255, 250, 242, 0.96);
  border: 1px solid var(--line-soft);
}

.action-text {
  color: #ffffff;
  text-align: center;
  font-size: 22rpx;
  font-weight: 800;
}

.action-btn.ready .action-text {
  color: var(--ink-main);
}
</style>
