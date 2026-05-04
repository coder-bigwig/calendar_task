<script setup lang="ts">
import dayjs from "dayjs";
import type { ExpenseRecord } from "@/types/task";

const props = defineProps<{
  expense: ExpenseRecord;
}>();

const emit = defineEmits<{
  (event: "edit"): void;
  (event: "delete"): void;
}>();

const formatOccurredAt = (value: string) => dayjs(value).format("HH:mm");
</script>

<template>
  <view class="expense-row">
    <view class="expense-body" @tap="emit('edit')">
      <view class="expense-topline">
        <text class="expense-time">{{ formatOccurredAt(props.expense.occurredAt) }}</text>
        <text class="expense-source">{{ props.expense.source === "wechat-notification" ? "Notify" : "Ledger" }}</text>
      </view>
      <text class="expense-title">{{ props.expense.merchant }}</text>
      <text v-if="props.expense.note" class="expense-note">{{ props.expense.note }}</text>
    </view>
    <view class="expense-side">
      <text class="expense-amount">¥{{ props.expense.amount.toFixed(2) }}</text>
      <view class="expense-delete" @tap="emit('delete')">
        <text class="delete-text">Delete</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.expense-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 22rpx;
  padding: 20rpx 0 24rpx;
  border-bottom: 1px solid rgba(183, 142, 99, 0.24);
}

.expense-body {
  flex: 1;
  min-width: 0;
}

.expense-topline {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.expense-time {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.82);
  color: var(--ink-main);
  font-size: 18rpx;
  font-weight: 800;
}

.expense-source {
  margin-left: 10rpx;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: var(--accent-soft);
  color: var(--accent-deep);
  font-size: 18rpx;
  font-weight: 800;
  text-transform: uppercase;
}

.expense-title {
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
}

.expense-note {
  display: block;
  margin-top: 10rpx;
  color: var(--ink-soft);
  font-size: 22rpx;
  line-height: 1.5;
}

.expense-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: 20rpx;
}

.expense-amount {
  color: var(--accent-deep);
  font-size: 30rpx;
  font-weight: 800;
}

.expense-delete {
  margin-top: 18rpx;
}

.delete-text {
  color: #b14141;
  font-size: 22rpx;
  font-weight: 800;
}
</style>
