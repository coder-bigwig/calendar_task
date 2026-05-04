<script setup lang="ts">
import { onHide, onLaunch, onShow } from "@dcloudio/uni-app";
import { fetchRemoteVersionInfo, presentUpdateDialog, shouldPromptForUpdate } from "@/utils/update";

let hasCheckedAppUpdate = false;
let isCheckingAppUpdate = false;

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
  checkAppUpdate();
});

onShow(() => {
  console.log("Calendar app show");
});

onHide(() => {
  console.log("Calendar app hide");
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
