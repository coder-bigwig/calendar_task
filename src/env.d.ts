/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent<Record<string, never>, Record<string, never>, unknown>;
  export default component;
}

declare global {
  interface Window {
    CalendarNative?: {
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

    addEventListener(
      type: "calendar-native-launch-payload",
      listener: (event: CustomEvent<string>) => void,
      options?: boolean | AddEventListenerOptions
    ): void;
    removeEventListener(
      type: "calendar-native-launch-payload",
      listener: (event: CustomEvent<string>) => void,
      options?: boolean | EventListenerOptions
    ): void;
  }
}
