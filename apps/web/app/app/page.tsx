import { MemoryWallBoard } from "@/components/memory-wall-board";
import { OnboardingShell } from "@/components/onboarding-shell";
import { getViewerCoupleSpace, requireSignedInUser } from "@/lib/auth/viewer";
import { getWallRenderableItems } from "@/lib/wall";

export default async function ProtectedAppPage() {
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

  const wallItems = await getWallRenderableItems(viewer.couple.id);

  return (
    <MemoryWallBoard
      coupleId={viewer.couple.id}
      coupleTitle={viewer.couple.title}
      initialItems={wallItems}
      inviteCode={viewer.couple.invite_code}
      membersCount={viewer.members.length}
    />
  );
}
