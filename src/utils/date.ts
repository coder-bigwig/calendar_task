import dayjs from "dayjs";

export const DATE_FMT = "YYYY-MM-DD";

export const toDateKey = (value: Date | string) => dayjs(value).format(DATE_FMT);

export const getMonthMatrix = (monthStart: dayjs.Dayjs) => {
  const start = monthStart.startOf("month").startOf("week");
  const end = monthStart.endOf("month").endOf("week");
  const days: dayjs.Dayjs[] = [];
  let cursor = start;

  while (cursor.isBefore(end) || cursor.isSame(end, "day")) {
    days.push(cursor);
    cursor = cursor.add(1, "day");
  }

  const weeks: dayjs.Dayjs[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
};

export const startOfWeek = (dateKey: string) => dayjs(dateKey).startOf("week");
export const endOfWeek = (dateKey: string) => dayjs(dateKey).endOf("week");
export const startOfMonth = (dateKey: string) => dayjs(dateKey).startOf("month");
export const endOfMonth = (dateKey: string) => dayjs(dateKey).endOf("month");
