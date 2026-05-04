<script setup lang="ts">
import type { Task } from "@/types/task";

defineProps<{
  task: Task;
}>();

const emit = defineEmits<{
  (event: "toggle"): void;
  (event: "edit"): void;
  (event: "delete"): void;
}>();
</script>

<template>
  <view class="task-row" :class="{ done: task.isCompleted }">
    <view class="task-check" :class="{ done: task.isCompleted }" @tap="emit('toggle')">
      <text v-if="task.isCompleted" class="checkmark">OK</text>
    </view>
    <view class="task-body" @tap="emit('edit')">
      <view class="task-topline">
        <text class="task-state" :class="{ done: task.isCompleted }">
          {{ task.isCompleted ? "Done" : "Open" }}
        </text>
        <text v-if="task.isFromLongTask" class="task-tag">Long Task</text>
      </view>
      <text class="task-title" :class="{ done: task.isCompleted }">{{ task.title }}</text>
      <text class="task-hint">{{ task.isCompleted ? "Finished for this day" : "Tap title to edit details" }}</text>
    </view>
    <view class="task-delete" @tap="emit('delete')">
      <text class="delete-text">Delete</text>
    </view>
  </view>
</template>

<style scoped>
.task-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 22rpx;
  padding: 20rpx 0 24rpx;
  border-bottom: 1px solid rgba(183, 142, 99, 0.24);
  background: transparent;
}

.task-row.done {
  opacity: 0.88;
}

.task-check {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 64rpx;
  height: 64rpx;
  margin-right: 24rpx;
  border: 3rpx solid var(--line-strong);
  border-radius: 22rpx;
  background: rgba(255, 250, 242, 0.5);
}

.task-check.done {
  border-color: var(--olive-main);
  background: var(--olive-main);
}

.checkmark {
  color: #ffffff;
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
}

.task-body {
  flex: 1;
}

.task-topline {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.task-state {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: var(--accent-soft);
  color: var(--accent-deep);
  font-size: 18rpx;
  font-weight: 800;
  letter-spacing: 1rpx;
  text-transform: uppercase;
}

.task-state.done {
  background: var(--olive-soft);
  color: #4d6941;
}

.task-delete {
  align-self: center;
  margin-left: 20rpx;
  padding: 12rpx 8rpx;
  border-radius: 999rpx;
  background: transparent;
}

.delete-text {
  color: #b14141;
  font-size: 22rpx;
  font-weight: 800;
  opacity: 0.9;
}

.task-title {
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
}

.task-title.done {
  color: #67725f;
  text-decoration: line-through;
}

.task-tag {
  margin-left: 10rpx;
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.72);
  color: var(--ink-main);
  font-size: 18rpx;
  font-weight: 800;
}

.task-hint {
  display: block;
  margin-top: 10rpx;
  color: var(--ink-soft);
  font-size: 22rpx;
}
</style>
