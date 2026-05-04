import dayjs from "dayjs";

export type NativeLaunchPayload =
  | {
      type: "payment_capture";
      draftId?: string;
      amount: number;
      occurredAt: string;
      merchant?: string;
      sourceKey?: string;
    }
  | {
      type: "ledger_reminder";
      draftId: string;
    };

export type NativeReminderPayload = {
  draftId: string;
  amount: number;
  occurredAt: string;
  remindAt: string;
};

export type NativePermissionStatus = {
  hasNativeBridge: boolean;
  notificationsEnabled: boolean;
  notificationAccessEnabled: boolean;
  exactAlarmEnabled: boolean;
  canRequestExactAlarm: boolean;
};

type CalendarNativeBridge = {
  getLaunchPayload?: () => string;
  clearLaunchPayload?: () => void;
  scheduleLedgerReminder?: (payload: string) => boolean;
  cancelLedgerReminder?: (draftId: string) => boolean;
  getPermissionStatus?: () => string;
  requestNotificationPermission?: () => void;
  openNotificationAccessSettings?: () => void;
  openNotificationSettings?: () => void;
  openExactAlarmSettings?: () => void;
  openExternalUrl?: (url: string) => void;
};

type NativeLaunchPayloadEvent = CustomEvent<string>;

const getNativeBridge = (): CalendarNativeBridge | null => {
  if (typeof window === "undefined") {
    return null;
  }

  return (window as Window & { CalendarNative?: CalendarNativeBridge }).CalendarNative ?? null;
};

export const hasNativeBridge = () => Boolean(getNativeBridge());

export const readNativePermissionStatus = (): NativePermissionStatus => {
  const bridge = getNativeBridge();
  const fallback: NativePermissionStatus = {
    hasNativeBridge: Boolean(bridge),
    notificationsEnabled: Boolean(bridge),
    notificationAccessEnabled: Boolean(bridge),
    exactAlarmEnabled: Boolean(bridge),
    canRequestExactAlarm: false
  };

  const raw = bridge?.getPermissionStatus?.();
  if (!raw) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<NativePermissionStatus>;
    return {
      hasNativeBridge: true,
      notificationsEnabled: Boolean(parsed.notificationsEnabled),
      notificationAccessEnabled: Boolean(parsed.notificationAccessEnabled),
      exactAlarmEnabled: Boolean(parsed.exactAlarmEnabled),
      canRequestExactAlarm: Boolean(parsed.canRequestExactAlarm)
    };
  } catch (error) {
    console.warn("Failed to parse native permission status", error);
    return fallback;
  }
};

export const readNativeLaunchPayload = (): NativeLaunchPayload | null => {
  const bridge = getNativeBridge();
  const raw = bridge?.getLaunchPayload?.();
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as NativeLaunchPayload;
  } catch (error) {
    console.warn("Failed to parse native launch payload", error);
    return null;
  }
};

export const listenNativeLaunchPayload = (handler: (payload: NativeLaunchPayload) => void) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  const listener = (event: Event) => {
    const raw = (event as NativeLaunchPayloadEvent).detail;
    if (!raw) {
      return;
    }

    try {
      handler(JSON.parse(raw) as NativeLaunchPayload);
    } catch (error) {
      console.warn("Failed to parse native launch payload event", error);
    }
  };

  window.addEventListener("calendar-native-launch-payload", listener);
  return () => {
    window.removeEventListener("calendar-native-launch-payload", listener);
  };
};

export const clearNativeLaunchPayload = () => {
  getNativeBridge()?.clearLaunchPayload?.();
};

export const scheduleNativeLedgerReminder = (payload: NativeReminderPayload) => {
  const remindAt = dayjs(payload.remindAt);
  if (!remindAt.isValid()) {
    return false;
  }

  return Boolean(
    getNativeBridge()?.scheduleLedgerReminder?.(
      JSON.stringify({
        ...payload,
        remindAt: remindAt.valueOf()
      })
    )
  );
};

export const cancelNativeLedgerReminder = (draftId: string) =>
  Boolean(getNativeBridge()?.cancelLedgerReminder?.(draftId));

export const openNotificationAccessSettings = () => {
  getNativeBridge()?.openNotificationAccessSettings?.();
};

export const openNotificationSettings = () => {
  getNativeBridge()?.openNotificationSettings?.();
};

export const requestNativeNotificationPermission = () => {
  getNativeBridge()?.requestNotificationPermission?.();
};

export const openExactAlarmSettings = () => {
  getNativeBridge()?.openExactAlarmSettings?.();
};

export const openExternalUrl = (url: string) => {
  const bridge = getNativeBridge();
  if (bridge?.openExternalUrl) {
    bridge.openExternalUrl(url);
    return;
  }

  if (typeof window !== "undefined" && typeof window.open === "function") {
    window.open(url, "_blank");
  }
};
