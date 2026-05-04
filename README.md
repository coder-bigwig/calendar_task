# Calendar Task App (uni-app)

项目已经从 Expo / React Native 重构为 `uni-app + Vue 3 + Pinia + TypeScript` 结构，原有功能保留：

- 日历选择日期查看任务
- 创建、编辑、完成任务
- 长期任务批量导入
- 日 / 周 / 月完成率统计

## Run

```bash
npm install
npm run dev:h5
```

## Common Commands

```bash
npm run build:h5
npm run dev:mp-weixin
npm run type-check
```

## Structure

```txt
src/
  App.vue
  main.ts
  pages.json
  manifest.json
  pages/
    home/index.vue
    stats/index.vue
  components/
    AppTabBar.vue
    CalendarPanel.vue
    DateJumpPopup.vue
    LongTaskImportPopup.vue
    RateSummaryCard.vue
    TaskEditorPopup.vue
    TaskItemCard.vue
  composables/
    useHomeTaskPage.ts
    useStatsPage.ts
  stores/
    task.ts
  types/
    task.ts
  utils/
    date.ts
```

## Storage

数据通过 `uni.setStorageSync` / `uni.getStorageSync` 持久化，离线可用。
