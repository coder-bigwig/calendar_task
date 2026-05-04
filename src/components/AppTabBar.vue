<script setup lang="ts">
type TabId = "home" | "ledger" | "status";

const props = defineProps<{
  current: TabId;
}>();

const tabMap: Record<TabId, string> = {
  home: "/pages/home/index",
  ledger: "/pages/ledger/index",
  status: "/pages/stats/index"
};

const goPage = (target: TabId) => {
  if (props.current === target) {
    return;
  }

  uni.redirectTo({ url: tabMap[target] });
};
</script>

<template>
  <view class="tab-bar">
    <view class="tab-item" :class="{ active: current === 'home' }" @tap="goPage('home')">
      <view class="tab-icon home-icon">
        <view class="home-roof" />
        <view class="home-body" />
      </view>
      <text class="tab-label">Home</text>
    </view>
    <view class="tab-item" :class="{ active: current === 'ledger' }" @tap="goPage('ledger')">
      <view class="tab-icon ledger-icon">
        <view class="ledger-line line-a" />
        <view class="ledger-line line-b" />
        <view class="ledger-line line-c" />
      </view>
      <text class="tab-label">Ledger</text>
    </view>
    <view class="tab-item" :class="{ active: current === 'status' }" @tap="goPage('status')">
      <view class="tab-icon stats-icon">
        <view class="stats-bar bar-a" />
        <view class="stats-bar bar-b" />
        <view class="stats-bar bar-c" />
      </view>
      <text class="tab-label">Status</text>
    </view>
  </view>
</template>

<style scoped>
.tab-bar {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: 20rpx;
  display: flex;
  padding: 10rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  border-radius: 38rpx;
  background: rgba(255, 250, 242, 0.82);
  backdrop-filter: blur(12rpx);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 94rpx;
  margin: 0 6rpx;
  border-radius: 28rpx;
}

.tab-icon {
  position: relative;
  width: 34rpx;
  height: 34rpx;
  margin-bottom: 8rpx;
  color: var(--ink-main);
}

.home-icon {
  display: flex;
  justify-content: center;
  align-items: flex-end;
}

.home-roof {
  position: absolute;
  top: 2rpx;
  width: 22rpx;
  height: 22rpx;
  border-top: 4rpx solid currentColor;
  border-left: 4rpx solid currentColor;
  transform: rotate(45deg);
  border-top-left-radius: 6rpx;
}

.home-body {
  width: 22rpx;
  height: 18rpx;
  border: 4rpx solid currentColor;
  border-radius: 5rpx;
  background: transparent;
}

.ledger-icon {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.ledger-line {
  height: 4rpx;
  border-radius: 999rpx;
  background: currentColor;
}

.ledger-line + .ledger-line {
  margin-top: 5rpx;
}

.line-a {
  width: 30rpx;
}

.line-b {
  width: 22rpx;
}

.line-c {
  width: 26rpx;
}

.stats-icon {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 4rpx;
}

.stats-bar {
  width: 6rpx;
  border-radius: 999rpx;
  background: currentColor;
}

.bar-a {
  height: 16rpx;
}

.bar-b {
  height: 24rpx;
}

.bar-c {
  height: 12rpx;
}

.tab-item.active {
  background: linear-gradient(135deg, var(--accent-main), #ef8b62);
  box-shadow: 0 8rpx 18rpx rgba(175, 57, 35, 0.16);
}

.tab-label {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--ink-main);
}

.tab-item.active .tab-icon {
  color: #fffaf2;
}

.tab-item.active .tab-label {
  color: #fffaf2;
}
</style>
