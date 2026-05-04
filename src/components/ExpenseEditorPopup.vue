<script setup lang="ts">
import { ref, watch } from "vue";
import { isValidDateKey } from "@/utils/date";

export type ExpenseEditorValue = {
  amount: number;
  merchant: string;
  note: string;
  date: string;
};

const props = withDefaults(
  defineProps<{
    visible: boolean;
    title: string;
    submitText: string;
    initialValue?: Partial<ExpenseEditorValue> & { occurredAt?: string };
  }>(),
  {
    initialValue: () => ({})
  }
);

const emit = defineEmits<{
  (event: "close"): void;
  (event: "submit", value: ExpenseEditorValue): void;
}>();

const amount = ref("");
const merchant = ref("");
const note = ref("");
const date = ref("");
const error = ref("");

watch(
  () => props.visible,
  (visible) => {
    if (!visible) {
      return;
    }

    amount.value = props.initialValue?.amount ? String(props.initialValue.amount) : "";
    merchant.value = props.initialValue?.merchant ?? "";
    note.value = props.initialValue?.note ?? "";
    date.value = props.initialValue?.date ?? "";
    error.value = "";
  },
  { immediate: true }
);

const submit = () => {
  const parsedAmount = Math.round(Number(amount.value) * 100) / 100;
  const safeMerchant = merchant.value.trim();
  const safeNote = note.value.trim();
  const safeDate = date.value.trim();

  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    error.value = "Enter an amount greater than 0.";
    return;
  }

  if (!safeMerchant) {
    error.value = "Enter a merchant or payment target.";
    return;
  }

  if (!isValidDateKey(safeDate)) {
    error.value = "Use a valid date like 2026-04-19.";
    return;
  }

  emit("submit", {
    amount: parsedAmount,
    merchant: safeMerchant,
    note: safeNote,
    date: safeDate
  });
};
</script>

<template>
  <view v-if="visible" class="popup-mask" @tap="emit('close')">
    <view class="popup-sheet" @tap.stop>
      <text class="popup-title">{{ title }}</text>
      <text v-if="initialValue?.occurredAt" class="helper-text">Payment time {{ initialValue.occurredAt }}</text>
      <input
        v-model="amount"
        class="popup-input"
        type="digit"
        placeholder="Amount, e.g. 32.80"
        placeholder-class="popup-placeholder"
      />
      <input
        v-model="merchant"
        class="popup-input spaced"
        placeholder="Merchant or category"
        placeholder-class="popup-placeholder"
      />
      <input
        v-model="date"
        class="popup-input spaced"
        placeholder="Date, YYYY-MM-DD"
        placeholder-class="popup-placeholder"
      />
      <textarea
        v-model="note"
        class="popup-textarea"
        auto-height
        maxlength="120"
        placeholder="Purpose or note"
        placeholder-class="popup-placeholder"
      />
      <text v-if="error" class="error-text">{{ error }}</text>
      <view class="popup-actions">
        <view class="popup-btn secondary" @tap="emit('close')">
          <text class="secondary-text">Cancel</text>
        </view>
        <view class="popup-btn primary" @tap="submit">
          <text class="primary-text">{{ submitText }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.popup-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: flex-end;
  background: rgba(12, 23, 40, 0.35);
  z-index: 50;
}

.popup-sheet {
  width: 100%;
  padding: 32rpx;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
  border-top-left-radius: 52rpx;
  border-top-right-radius: 52rpx;
  border-top: 1px solid var(--line-soft);
  background: linear-gradient(180deg, #fffaf2 0%, #f5e5d2 100%);
}

.popup-title {
  display: block;
  margin-bottom: 14rpx;
  color: var(--ink-main);
  font-size: 36rpx;
  font-weight: 800;
}

.helper-text {
  display: block;
  margin-bottom: 20rpx;
  color: var(--ink-soft);
  font-size: 22rpx;
}

.popup-input,
.popup-textarea {
  width: 100%;
  padding: 22rpx 24rpx;
  border: 1px solid var(--line-soft);
  border-radius: 24rpx;
  color: var(--ink-main);
  font-size: 28rpx;
  background: rgba(255, 255, 255, 0.86);
}

.popup-input {
  height: 88rpx;
}

.popup-input.spaced,
.popup-textarea {
  margin-top: 16rpx;
}

.popup-textarea {
  min-height: 120rpx;
}

.popup-placeholder {
  color: var(--ink-soft);
}

.error-text {
  display: block;
  margin-top: 16rpx;
  color: var(--accent-deep);
  font-size: 24rpx;
}

.popup-actions {
  display: flex;
  margin-top: 28rpx;
}

.popup-btn {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 84rpx;
  border-radius: 999rpx;
  border: 1px solid var(--line-soft);
}

.popup-btn + .popup-btn {
  margin-left: 20rpx;
}

.popup-btn.secondary {
  background: rgba(255, 250, 242, 0.95);
}

.popup-btn.primary {
  background: linear-gradient(135deg, var(--accent-main), #f08f67);
  border-color: var(--accent-deep);
}

.secondary-text {
  color: var(--ink-main);
  font-weight: 700;
}

.primary-text {
  color: #ffffff;
  font-weight: 800;
}
</style>
