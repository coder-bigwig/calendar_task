<script setup lang="ts">
import { onHide, onLaunch, onShow } from "@dcloudio/uni-app";
import { onUnmounted } from "vue";
import { useTaskStore } from "@/stores/task";
import {
  clearNativeLaunchPayload,
  listenNativeLaunchPayload,
  readNativeLaunchPayload,
  type NativeLaunchPayload
} from "@/utils/nativeBridge";
import { fetchRemoteVersionInfo, presentUpdateDialog, shouldPromptForUpdate } from "@/utils/update";

const taskStore = useTaskStore();
let hasCheckedAppUpdate = false;
let isCheckingAppUpdate = false;

const routeToLedger = (draftId: string) => {
  if (!draftId) {
    return;
  }

  uni.reLaunch({
    url: `/pages/ledger/index?draftId=${draftId}`
  });
};

const handleNativeLaunchPayload = (incomingPayload?: NativeLaunchPayload) => {
  const payload = incomingPayload ?? readNativeLaunchPayload();
  if (!payload) {
    return;
  }

  let draftId = "";
  if (payload.type === "payment_capture") {
    draftId = taskStore.ingestNativePayment({
      amount: payload.amount,
      occurredAt: payload.occurredAt,
      merchant: payload.merchant,
      draftId: payload.draftId,
      sourceKey: payload.sourceKey
    });
  } else if (payload.type === "ledger_reminder") {
    draftId = payload.draftId;
    taskStore.markLedgerDraftPending(payload.draftId);
  }

  clearNativeLaunchPayload();
  if (!draftId) {
    return;
  }

  setTimeout(() => {
    routeToLedger(draftId);
  }, 0);
};

const checkAppUpdate = async () => {
  if (hasCheckedAppUpdate || isCheckingAppUpdate) {
    return;
  }

  isCheckingAppUpdate = true;
  try {
    const remote = await fetchRemoteVersionInfo();
    if (remote && shouldPromptForUpdate(remote)) {
      presentUpdateDialog(remote);
    }
    hasCheckedAppUpdate = true;
  } catch (error) {
    console.warn("Update check failed", error);
  } finally {
    isCheckingAppUpdate = false;
  }
};

onLaunch(() => {
  console.log("Calendar app launch");
  handleNativeLaunchPayload();
  checkAppUpdate();
});

onShow(() => {
  console.log("Calendar app show");
  handleNativeLaunchPayload();
});

onHide(() => {
  console.log("Calendar app hide");
});

const stopListeningNativeLaunchPayload = listenNativeLaunchPayload((payload) => {
  handleNativeLaunchPayload(payload);
});

onUnmounted(() => {
  stopListeningNativeLaunchPayload();
});
</script>

<style>
page {
  --bg-main: #f6ecdf;
  --bg-wash: #f3e1cb;
  --surface-main: #fffaf2;
  --surface-strong: #f7ead8;
  --surface-soft: #f2dfca;
  --line-soft: #d9c4a8;
  --line-strong: #b78e63;
  --ink-main: #1f2a44;
  --ink-soft: #6d6257;
  --accent-main: #df5b43;
  --accent-deep: #af3923;
  --accent-soft: #f7c6b9;
  --olive-main: #6f8a58;
  --olive-soft: #dfe7cd;
  --gold-main: #c58a2c;
  --paper-shadow: 0 10rpx 24rpx rgba(69, 42, 20, 0.05);
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.85), transparent 38%),
    linear-gradient(180deg, #f8f0e4 0%, #f2e1cc 100%);
  color: var(--ink-main);
  font-size: 28rpx;
  font-family: "Avenir Next", "PingFang SC", "Microsoft YaHei", sans-serif;
}

view,
scroll-view,
swiper,
button,
input,
textarea {
  box-sizing: border-box;
}

text {
  box-sizing: border-box;
}
</style>
