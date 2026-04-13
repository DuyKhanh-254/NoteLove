import { CalendarPageShell } from "@/components/calendar-page-shell";
import { OnboardingShell } from "@/components/onboarding-shell";
import { getViewerCoupleSpace, requireSignedInUser } from "@/lib/auth/viewer";
import { getCalendarPageData, parseCalendarMonthParam } from "@/lib/calendar";

type CalendarPageProps = {
  searchParams?: Promise<{
    month?: string | string[];
  }>;
};

function readMonthParam(month: string | string[] | undefined): string | undefined {
  if (Array.isArray(month)) {
    return month[0];
  }

  return month;
}

export default async function ProtectedCalendarPage({ searchParams }: CalendarPageProps) {
  await requireSignedInUser();
  const viewer = await getViewerCoupleSpace();

  if (!viewer) {
    return null;
  }

  if (!viewer.couple || !viewer.relationshipSettings || !viewer.membership) {
    return (
      <OnboardingShell
        defaultDisplayName={viewer.profile?.display_name}
        email={viewer.user.email ?? "unknown email"}
      />
    );
  }

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const month = parseCalendarMonthParam(readMonthParam(resolvedSearchParams?.month));
  const data = await getCalendarPageData({
    coupleId: viewer.couple.id,
    currentUserId: viewer.user.id,
    members: viewer.members,
    month,
    relationshipSettings: viewer.relationshipSettings
  });

  return <CalendarPageShell coupleId={viewer.couple.id} data={data} />;
}
