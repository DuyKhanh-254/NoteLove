import { LoveDaysPageShell } from "@/components/love-days-page-shell";
import { OnboardingShell } from "@/components/onboarding-shell";
import { getViewerCoupleSpace, requireSignedInUser } from "@/lib/auth/viewer";
import { getLoveDaysPageData } from "@/lib/love-days";

export default async function ProtectedLoveDaysPage() {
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

  const data = await getLoveDaysPageData({
    coupleId: viewer.couple.id,
    loadingCoverPath: viewer.relationshipSettings.loading_cover_path,
    relationshipStartDate: viewer.relationshipSettings.relationship_start_date
  });

  return <LoveDaysPageShell coupleId={viewer.couple.id} data={data} />;
}
