type CalendarNativeBridge = {
  openExternalUrl?: (url: string) => void;
};

const getNativeBridge = (): CalendarNativeBridge | null => {
  if (typeof window === "undefined") {
    return null;
  }

  return (window as Window & { CalendarNative?: CalendarNativeBridge }).CalendarNative ?? null;
};

export const hasNativeBridge = () => Boolean(getNativeBridge());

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
