import type { CalendarPageData } from "@/lib/calendar";
import { CalendarMonthBoard } from "./calendar-month-board";
import { CalendarRemindersRail } from "./calendar-reminders-rail";

type CalendarPageShellProps = {
  coupleId: string;
  data: CalendarPageData;
};

export function CalendarPageShell({ coupleId, data }: CalendarPageShellProps) {
  return (
    <main className="calendar-page" data-testid="calendar-page">
      <div className="calendar-page__layout">
        <CalendarMonthBoard month={data.month} />
        <CalendarRemindersRail
          coupleId={coupleId}
          defaultDate={data.defaultCustomEventDate}
          reminders={data.reminders}
        />
      </div>
    </main>
  );
}
