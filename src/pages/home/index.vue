<script setup lang="ts">
import AppTabBar from "@/components/AppTabBar.vue";
import CalendarPanel from "@/components/CalendarPanel.vue";
import DateJumpPopup from "@/components/DateJumpPopup.vue";
import LongTaskImportPopup from "@/components/LongTaskImportPopup.vue";
import TaskEditorPopup from "@/components/TaskEditorPopup.vue";
import TaskItemCard from "@/components/TaskItemCard.vue";
import { useHomeTaskPage } from "@/composables/useHomeTaskPage";

const {
  markedDates,
  month,
  selectedDate,
  selectedDateTasks,
  completedCount,
  pendingLedgerDraftCount,
  createVisible,
  editVisible,
  longTaskVisible,
  jumpVisible,
  editingTask,
  selectDate,
  changeMonth,
  goToday,
  openCreate,
  openEdit,
  closeEdit,
  submitCreate,
  submitEdit,
  submitLongTask,
  deleteTask,
  submitJump,
  toggleTask
} = useHomeTaskPage();

const openJump = () => {
  jumpVisible.value = true;
};

const closeJump = () => {
  jumpVisible.value = false;
};

const openLongTask = () => {
  longTaskVisible.value = true;
};

const closeLongTask = () => {
  longTaskVisible.value = false;
};

const closeCreate = () => {
  createVisible.value = false;
};
</script>

<template>
  <view class="page-shell">
    <view class="page-orb orb-a" />
    <view class="page-orb orb-b" />
    <scroll-view scroll-y class="page-scroll">
      <view class="page-content">
        <CalendarPanel
          :month="month"
          :selected-date="selectedDate"
          :marked-dates="markedDates"
          show-quick-actions
          @change-month="changeMonth"
          @select-date="selectDate"
          @today="goToday"
          @jump="openJump"
        />

        <view class="task-header">
          <view class="task-copy">
            <text class="section-title">Tasks</text>
            <view class="stat-row">
              <view class="stat-chip">
                <text class="stat-chip-text">Total {{ selectedDateTasks.length }}</text>
              </view>
              <view class="stat-chip">
                <text class="stat-chip-text">Done {{ completedCount }}</text>
              </view>
            </view>
          </view>
          <view class="quick-actions">
            <view class="action-btn secondary" @tap="openLongTask">
              <text class="secondary-btn-text">Long</text>
            </view>
            <view class="action-btn primary" @tap="openCreate">
              <text class="primary-btn-text">Add</text>
            </view>
          </view>
        </view>

        <view v-if="pendingLedgerDraftCount > 0" class="ledger-banner">
          <text class="ledger-banner-title">{{ pendingLedgerDraftCount }} pending payment draft{{ pendingLedgerDraftCount > 1 ? "s" : "" }}</text>
          <text class="ledger-banner-text">Open Ledger to record them now or schedule reminders.</text>
        </view>

        <view v-if="selectedDateTasks.length === 0" class="empty-card">
          <text class="empty-title">Nothing queued for this day</text>
          <text class="empty-text">Tap Add to create a task, or use Long to stamp one across multiple dates.</text>
        </view>
        <view v-else class="task-stack">
          <TaskItemCard
            v-for="task in selectedDateTasks"
            :key="task.id"
            :task="task"
            @toggle="toggleTask(selectedDate, task.id)"
            @edit="openEdit(task)"
            @delete="deleteTask(task)"
          />
        </view>
      </view>
    </scroll-view>

    <AppTabBar current="home" />

    <TaskEditorPopup
      :visible="createVisible"
      :title="`Create task on ${selectedDate}`"
      submit-text="Create"
      @close="closeCreate"
      @submit="submitCreate"
    />

    <TaskEditorPopup
      :visible="editVisible"
      title="Edit task"
      submit-text="Save"
      :initial-value="editingTask?.title ?? ''"
      @close="closeEdit"
      @submit="submitEdit"
    />

    <LongTaskImportPopup
      :visible="longTaskVisible"
      :marked-dates="markedDates"
      @close="closeLongTask"
      @submit="submitLongTask($event.title, $event.dates)"
    />

    <DateJumpPopup
      :visible="jumpVisible"
      :initial-value="selectedDate"
      @close="closeJump"
      @submit="submitJump"
    />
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
  top: 80rpx;
  right: -40rpx;
  width: 240rpx;
  height: 240rpx;
  background: rgba(223, 91, 67, 0.16);
}

.orb-b {
  left: -50rpx;
  top: 620rpx;
  width: 220rpx;
  height: 220rpx;
  background: rgba(111, 138, 88, 0.13);
}

.page-scroll {
  height: 100vh;
}

.page-content {
  padding: 28rpx;
  padding-bottom: 180rpx;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin: 28rpx 0 20rpx;
}

.task-copy {
  max-width: 460rpx;
}

.section-title {
  color: var(--ink-main);
  font-size: 42rpx;
  font-weight: 800;
}

.stat-row {
  display: flex;
  margin-top: 14rpx;
}

.stat-chip {
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.68);
}

.stat-chip + .stat-chip {
  margin-left: 12rpx;
}

.stat-chip-text {
  color: var(--ink-main);
  font-size: 22rpx;
  font-weight: 800;
}

.quick-actions {
  display: flex;
}

.action-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  min-width: 128rpx;
  height: 78rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
}

.action-btn + .action-btn {
  margin-left: 12rpx;
}

.action-btn.primary {
  border-color: var(--accent-deep);
  background: linear-gradient(135deg, var(--accent-main), #ef8a62);
}

.action-btn.secondary {
  background: rgba(255, 250, 242, 0.96);
}

.primary-btn-text {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 800;
}

.secondary-btn-text {
  color: var(--ink-main);
  font-size: 24rpx;
  font-weight: 800;
}

.task-stack {
  padding-top: 6rpx;
}

.ledger-banner {
  margin-bottom: 20rpx;
  padding: 22rpx 24rpx;
  border-radius: 28rpx;
  background: rgba(46, 123, 194, 0.1);
}

.ledger-banner-title {
  display: block;
  color: var(--ink-main);
  font-size: 28rpx;
  font-weight: 800;
}

.ledger-banner-text {
  display: block;
  margin-top: 8rpx;
  color: var(--ink-soft);
  font-size: 22rpx;
}

.empty-card {
  padding: 52rpx 40rpx;
  border-radius: 38rpx;
  background: rgba(255, 250, 242, 0.52);
}

.empty-title {
  display: block;
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
  text-align: center;
}

.empty-text {
  display: block;
  max-width: 540rpx;
  margin: 12rpx auto 0;
  color: var(--ink-soft);
  font-size: 24rpx;
  text-align: center;
  line-height: 1.6;
}
</style>
