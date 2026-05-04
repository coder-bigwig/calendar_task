import manifest from "@/manifest.json";
import { GITEE_UPDATE_CONFIG, isGiteeUpdateConfigured } from "@/config/update";
import { openExternalUrl } from "@/utils/nativeBridge";

type GiteeContentResponse = {
  content?: string;
  encoding?: string;
};

type VersionPayload = Record<string, unknown>;

export type RemoteVersionInfo = {
  latestVersion: string;
  versionCode: number;
  apkUrl: string;
  updateLog: string;
  force: boolean;
};

export const CURRENT_APP_VERSION = {
  versionName: manifest.versionName,
  versionCode: Number(manifest.versionCode)
};

const storageKey = "calendar-update-ignore-version-code";

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

const buildVersionApiUrl = () => {
  const { owner, repo, branch, versionFilePath } = GITEE_UPDATE_CONFIG;
  return `https://gitee.com/api/v5/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodePath(versionFilePath)}?ref=${encodeURIComponent(branch)}`;
};

const buildVersionRawUrl = () => {
  const { owner, repo, branch, versionFilePath } = GITEE_UPDATE_CONFIG;
  return `https://gitee.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/raw/${encodeURIComponent(branch)}/${encodePath(versionFilePath)}`;
};

const buildVersionUrls = () => {
  const urls = [
    GITEE_UPDATE_CONFIG.versionFileUrl.trim(),
    buildVersionRawUrl(),
    buildVersionApiUrl()
  ].filter(Boolean);

  return Array.from(new Set(urls));
};

const decodeUtf8Bytes = (bytes: Uint8Array) => {
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder("utf-8").decode(bytes);
  }

  return decodeURIComponent(Array.from(bytes, (byte) => `%${byte.toString(16).padStart(2, "0")}`).join(""));
};

const decodeBase64 = (value: string) => {
  if (typeof atob === "function") {
    const binary = atob(value.replace(/\s/g, ""));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return decodeUtf8Bytes(bytes);
  }

  throw new Error("Base64 decode is not available in this environment.");
};

const requestText = (url: string) =>
  new Promise<string>((resolve, reject) => {
    uni.request({
      url,
      method: "GET",
      success: (response) => {
        const statusCode = Number(response.statusCode ?? 0);
        if (statusCode < 200 || statusCode >= 300) {
          reject(new Error(`Version request failed with HTTP ${statusCode}.`));
          return;
        }

        const data = response.data as GiteeContentResponse | string;
        if (typeof data === "string") {
          resolve(data);
          return;
        }

        if (typeof data?.content === "string") {
          resolve(data.encoding === "base64" ? decodeBase64(data.content) : data.content);
          return;
        }

        reject(new Error("Version response is missing content."));
      },
      fail: (error) => {
        reject(error);
      }
    });
  });

const buildReleaseDownloadUrl = (payload: VersionPayload) => {
  const tag = String(payload.tag ?? payload.releaseTag ?? "").trim();
  const apkFileName = String(payload.apkFileName ?? "").trim();
  if (!tag || !apkFileName) {
    return "";
  }

  return `${GITEE_UPDATE_CONFIG.releaseBaseUrl.replace(/\/$/, "")}/${encodeURIComponent(tag)}/${encodeURIComponent(apkFileName)}`;
};

const normalizeApkUrl = (payload: VersionPayload) => {
  const explicitUrl = String(payload.apkUrl ?? payload.downloadUrl ?? payload.download_url ?? "").trim();
  const apkUrl = explicitUrl || buildReleaseDownloadUrl(payload);

  if (apkUrl.startsWith("//")) {
    return `https:${apkUrl}`;
  }

  if (apkUrl.startsWith("/")) {
    return `https://gitee.com${apkUrl}`;
  }

  return apkUrl;
};

const normalizeRemoteVersion = (payload: VersionPayload): RemoteVersionInfo => {
  const latestVersion = String(payload.latestVersion ?? payload.versionName ?? "").trim();
  const versionCode = Number(payload.versionCode ?? 0);
  const apkUrl = normalizeApkUrl(payload);
  const updateLog = String(payload.updateLog ?? payload.notes ?? "").trim();
  const force = Boolean(payload.force);

  if (!latestVersion || !Number.isFinite(versionCode) || versionCode <= 0 || !apkUrl) {
    throw new Error("Version file is missing required fields.");
  }

  return {
    latestVersion,
    versionCode,
    apkUrl,
    updateLog,
    force
  };
};

export const fetchRemoteVersionInfo = async () => {
  if (!isGiteeUpdateConfigured()) {
    return null;
  }

  let lastError: unknown = null;
  for (const url of buildVersionUrls()) {
    try {
      const raw = await requestText(url);
      const payload = JSON.parse(raw) as VersionPayload;
      return normalizeRemoteVersion(payload);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Unable to fetch version information.");
};

export const shouldPromptForUpdate = (remote: RemoteVersionInfo) => {
  if (remote.versionCode <= CURRENT_APP_VERSION.versionCode) {
    return false;
  }

  const ignoredVersionCode = Number(uni.getStorageSync(storageKey) || 0);
  if (!remote.force && ignoredVersionCode === remote.versionCode) {
    return false;
  }

  return true;
};

export const ignoreRemoteVersion = (versionCode: number) => {
  uni.setStorageSync(storageKey, versionCode);
};

export const clearIgnoredRemoteVersion = () => {
  uni.removeStorageSync(storageKey);
};

export const presentUpdateDialog = (remote: RemoteVersionInfo) => {
  const contentLines = [
    `当前版本 ${CURRENT_APP_VERSION.versionName}`,
    `最新版本 ${remote.latestVersion}`
  ];

  if (remote.updateLog) {
    contentLines.push("");
    contentLines.push(remote.updateLog);
  }

  uni.showModal({
    title: remote.force ? "发现重要更新" : "发现新版本",
    content: contentLines.join("\n"),
    confirmText: "去更新",
    cancelText: remote.force ? "关闭" : "稍后",
    showCancel: !remote.force,
    success: ({ confirm }) => {
      if (confirm) {
        openExternalUrl(remote.apkUrl);
        clearIgnoredRemoteVersion();
        return;
      }

      if (!remote.force) {
        ignoreRemoteVersion(remote.versionCode);
      }
    }
  });
};
