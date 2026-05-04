<script setup lang="ts">
import AppTabBar from "@/components/AppTabBar.vue";
import CalendarPanel from "@/components/CalendarPanel.vue";
import DateJumpPopup from "@/components/DateJumpPopup.vue";
import ExpenseEditorPopup from "@/components/ExpenseEditorPopup.vue";
import ExpenseItemCard from "@/components/ExpenseItemCard.vue";
import LedgerDraftActionPopup from "@/components/LedgerDraftActionPopup.vue";
import ReminderTimePopup from "@/components/ReminderTimePopup.vue";
import WechatImportPopup from "@/components/WechatImportPopup.vue";
import { useLedgerPage } from "@/composables/useLedgerPage";

const {
  markedDates,
  activeLedgerDrafts,
  permissionStatus,
  allPermissionsReady,
  month,
  selectedDate,
  selectedDateExpenses,
  selectedDateSummary,
  createVisible,
  editVisible,
  importVisible,
  jumpVisible,
  draftActionVisible,
  draftEditorVisible,
  reminderVisible,
  editingExpense,
  activeDraft,
  expenseInitialValue,
  draftExpenseInitialValue,
  reminderSeed,
  selectDate,
  changeMonth,
  goToday,
  openCreate,
  openEdit,
  closeEdit,
  submitCreate,
  submitEdit,
  submitWechatImport,
  deleteExpense,
  submitJump,
  showDraftAction,
  closeDraftAction,
  openDraftEditor,
  closeDraftEditor,
  submitDraftExpense,
  openReminder,
  closeReminder,
  submitReminder,
  dismissDraft,
  openPermissionGuide,
  openImport,
  closeImport,
  closeCreate
} = useLedgerPage();

const openJump = () => {
  jumpVisible.value = true;
};

const closeJump = () => {
  jumpVisible.value = false;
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

        <view v-if="!allPermissionsReady" class="permission-banner" @tap="openPermissionGuide">
          <view class="permission-copy">
            <text class="permission-title">Ledger setup incomplete</text>
            <text class="permission-text">
              Notifications {{ permissionStatus.notificationsEnabled ? "on" : "off" }} · Listener
              {{ permissionStatus.notificationAccessEnabled ? "on" : "off" }} · Exact reminder
              {{ permissionStatus.exactAlarmEnabled ? "on" : "off" }}
            </text>
          </view>
          <view class="permission-action">
            <text class="permission-action-text">Open Guide</text>
          </view>
        </view>

        <view v-if="activeLedgerDrafts.length > 0" class="draft-strip">
          <view class="draft-copy">
            <text class="draft-title">{{ activeLedgerDrafts.length }} payment draft{{ activeLedgerDrafts.length > 1 ? "s" : "" }}</text>
            <text class="draft-text">Tap one to record now or schedule a reminder.</text>
          </view>
          <scroll-view scroll-x class="draft-list">
            <view
              v-for="draft in activeLedgerDrafts"
              :key="draft.id"
              class="draft-pill"
              @tap="showDraftAction(draft.id)"
            >
              <text class="draft-pill-amount">¥{{ draft.amount.toFixed(2) }}</text>
              <text class="draft-pill-meta">{{ draft.status === "scheduled" ? "Scheduled" : "Pending" }}</text>
            </view>
          </scroll-view>
        </view>

        <view class="task-header">
          <view class="task-copy">
            <text class="section-title">Ledger</text>
            <view class="stat-row">
              <view class="stat-chip">
                <text class="stat-chip-text">Total ¥{{ selectedDateSummary.totalAmount.toFixed(2) }}</text>
              </view>
              <view class="stat-chip">
                <text class="stat-chip-text">{{ selectedDateSummary.entryCount }} records</text>
              </view>
            </view>
          </view>
          <view class="quick-actions">
            <view class="action-btn secondary" @tap="openImport">
              <text class="secondary-btn-text">Import</text>
            </view>
            <view class="action-btn primary" @tap="openCreate">
              <text class="primary-btn-text">Add</text>
            </view>
          </view>
        </view>

        <view v-if="selectedDateExpenses.length === 0" class="empty-card">
          <text class="empty-title">No expense recorded on this day</text>
          <text class="empty-text">Tap Add for a manual entry, import a CSV, or process a pending WeChat payment draft.</text>
        </view>
        <view v-else class="task-stack">
          <ExpenseItemCard
            v-for="expense in selectedDateExpenses"
            :key="expense.id"
            :expense="expense"
            @edit="openEdit(expense)"
            @delete="deleteExpense(expense)"
          />
        </view>
      </view>
    </scroll-view>

    <AppTabBar current="ledger" />

    <ExpenseEditorPopup
      :visible="createVisible"
      :title="`Add expense on ${selectedDate}`"
      submit-text="Save"
      :initial-value="{ date: selectedDate }"
      @close="closeCreate"
      @submit="submitCreate"
    />

    <ExpenseEditorPopup
      :visible="editVisible"
      title="Edit expense"
      submit-text="Save"
      :initial-value="expenseInitialValue"
      @close="closeEdit"
      @submit="submitEdit"
    />

    <ExpenseEditorPopup
      :visible="draftEditorVisible"
      title="Confirm WeChat payment"
      submit-text="Record"
      :initial-value="draftExpenseInitialValue"
      @close="closeDraftEditor"
      @submit="submitDraftExpense"
    />

    <LedgerDraftActionPopup
      :visible="draftActionVisible"
      :draft="activeDraft"
      @close="closeDraftAction"
      @now="openDraftEditor"
      @later="openReminder"
      @dismiss="dismissDraft"
    />

    <ReminderTimePopup
      :visible="reminderVisible"
      :initial-date="reminderSeed.date"
      :initial-time="reminderSeed.time"
      @close="closeReminder"
      @submit="submitReminder"
    />

    <WechatImportPopup
      :visible="importVisible"
      @close="closeImport"
      @submit="submitWechatImport"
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
  background: rgba(46, 123, 194, 0.14);
}

.orb-b {
  left: -50rpx;
  top: 620rpx;
  width: 220rpx;
  height: 220rpx;
  background: rgba(210, 139, 49, 0.12);
}

.page-scroll {
  height: 100vh;
}

.page-content {
  padding: 28rpx;
  padding-bottom: 180rpx;
}

.draft-strip {
  margin: 22rpx 0 8rpx;
  padding: 22rpx;
  border-radius: 30rpx;
  background: rgba(255, 250, 242, 0.64);
}

.permission-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 22rpx 0 8rpx;
  padding: 22rpx 24rpx;
  border-radius: 30rpx;
  background: rgba(46, 123, 194, 0.12);
  gap: 18rpx;
}

.permission-copy {
  flex: 1;
}

.permission-title {
  display: block;
  color: var(--ink-main);
  font-size: 28rpx;
  font-weight: 800;
}

.permission-text {
  display: block;
  margin-top: 8rpx;
  color: var(--ink-soft);
  font-size: 22rpx;
  line-height: 1.5;
}

.permission-action {
  padding: 16rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 250, 242, 0.94);
}

.permission-action-text {
  color: var(--ink-main);
  font-size: 22rpx;
  font-weight: 800;
}

.draft-copy {
  margin-bottom: 16rpx;
}

.draft-title {
  display: block;
  color: var(--ink-main);
  font-size: 30rpx;
  font-weight: 800;
}

.draft-text {
  display: block;
  margin-top: 8rpx;
  color: var(--ink-soft);
  font-size: 22rpx;
}

.draft-list {
  white-space: nowrap;
}

.draft-pill {
  display: inline-flex;
  flex-direction: column;
  margin-right: 16rpx;
  padding: 16rpx 22rpx;
  border-radius: 24rpx;
  background: rgba(223, 91, 67, 0.1);
}

.draft-pill-amount {
  color: var(--accent-deep);
  font-size: 28rpx;
  font-weight: 800;
}

.draft-pill-meta {
  margin-top: 6rpx;
  color: var(--ink-soft);
  font-size: 20rpx;
  font-weight: 700;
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
