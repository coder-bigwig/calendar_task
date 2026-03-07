# Calendar + Task + Stats App (Expo)

Mobile-first TODO app with:
- Calendar as the main entry
- Daily task list with quick completion toggle
- Long task import to multiple dates
- Completion stats (day/week/month)

## Run

```bash
npm install
npm run start
```

## APK Download

- Build URL: https://expo.dev/accounts/jyhxl/projects/calendar-tasks/builds/baddb3ad-6e0d-4a70-b870-1a0c9f520b72

Then press:
- `a` for Android emulator/device
- `i` for iOS simulator (macOS)
- `w` for Web preview

## Key Structure

```txt
App.tsx
src/
  components/
    MonthCalendar.tsx
    TaskItem.tsx
    TaskEditorModal.tsx
    LongTaskImportModal.tsx
    RateCard.tsx
  screens/
    HomeScreen.tsx
    StatsScreen.tsx
  store/
    useTaskStore.ts
  types/
    task.ts
  utils/
    date.ts
```

## Data Model

`Task`
- `id`
- `date` (`YYYY-MM-DD`)
- `title`
- `isCompleted`
- `isFromLongTask`
- `sourceLongTaskId` (optional)
- `createdAt`
- `updatedAt`

`LongTask`
- `id`
- `title`
- `createdAt`
- `updatedAt`

Long task import strategy:
- Create one `LongTask`
- Generate one independent `Task` instance per selected date
- Link each task by `sourceLongTaskId`
- Completion state is independent per date/task instance

## Core Logic

- Date click switches selected day and renders its tasks
- Task list is always sorted: uncompleted first, completed last
- Tap square to toggle completion
- Tap task body to edit title
- Long task modal supports multi-date import
- Stats page computes completion rate for day/week/month

## Storage

- Zustand + AsyncStorage (`persist`)
- Offline-ready local data persistence
