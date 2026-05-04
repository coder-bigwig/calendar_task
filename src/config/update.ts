export const GITEE_UPDATE_CONFIG = {
  owner: "coder-big",
  repo: "calendar_money",
  branch: "main",
  versionFilePath: "version.json",
  versionFileUrl: "https://gitee.com/coder-big/calendar_money/raw/main/version.json",
  releaseBaseUrl: "https://gitee.com/coder-big/calendar_money/releases/download"
};

export const isGiteeUpdateConfigured = () =>
  Boolean(
    GITEE_UPDATE_CONFIG.versionFileUrl.trim() ||
      (GITEE_UPDATE_CONFIG.owner.trim() && GITEE_UPDATE_CONFIG.repo.trim())
  );
