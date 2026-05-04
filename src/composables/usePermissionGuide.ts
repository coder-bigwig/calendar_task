import { computed, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import {
  openExactAlarmSettings,
  openNotificationAccessSettings,
  openNotificationSettings,
  readNativePermissionStatus,
  requestNativeNotificationPermission,
  type NativePermissionStatus
} from "@/utils/nativeBridge";

const readStatus = () => readNativePermissionStatus();

export function usePermissionGuide() {
  const status = ref<NativePermissionStatus>(readStatus());

  const refreshStatus = () => {
    status.value = readStatus();
  };

  const allReady = computed(
    () =>
      status.value.notificationsEnabled &&
      status.value.notificationAccessEnabled &&
      status.value.exactAlarmEnabled
  );

  const items = computed(() => [
    {
      id: "notifications",
      title: "App Notifications",
      description: "Needed so the app can alert you after a WeChat payment and at your reminder time.",
      ready: status.value.notificationsEnabled,
      actionText: "Enable",
      action: () => {
        requestNativeNotificationPermission();
        openNotificationSettings();
      }
    },
    {
      id: "listener",
      title: "Notification Access",
      description: "Needed so the app can read WeChat payment notifications and create payment drafts.",
      ready: status.value.notificationAccessEnabled,
      actionText: "Open Access",
      action: openNotificationAccessSettings
    },
    {
      id: "alarm",
      title: "Exact Reminders",
      description: "Needed so scheduled reminders fire close to the exact minute you selected.",
      ready: status.value.exactAlarmEnabled,
      actionText: status.value.canRequestExactAlarm ? "Allow Exact Alarm" : "Open Settings",
      action: openExactAlarmSettings
    }
  ]);

  onShow(() => {
    refreshStatus();
  });

  return {
    status,
    items,
    allReady,
    refreshStatus
  };
}
