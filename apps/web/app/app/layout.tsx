import type { ReactNode } from "react";
import { AppEntranceGate } from "@/components/app-entrance-gate";
import { AppHeader } from "@/components/app-header";
import { getViewerCoupleSpace, requireSignedInUser } from "@/lib/auth/viewer";
import { getLoadingExperienceData } from "@/lib/love-days";

export default async function ProtectedAppLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  await requireSignedInUser();
  const viewer = await getViewerCoupleSpace();
  const loadingExperience =
    viewer?.couple && viewer.relationshipSettings
      ? await getLoadingExperienceData({
          coupleId: viewer.couple.id,
          loadingCoverPath: viewer.relationshipSettings.loading_cover_path
        })
      : {
          coverAlt: "Couple cover image.",
          coverImageUrl: undefined,
          quote: "\"Tình yêu là khi ta cùng nhau già đi.\"",
          subtitle: "Đang sắp xếp lại những mảnh ký ức ấm áp.",
          title: "Ghi lại những khoảnh khắc..."
        };

  return (
    <div className="page-shell page-shell--app">
      <AppHeader />
      <AppEntranceGate
        coverAlt={loadingExperience.coverAlt}
        coverImageUrl={loadingExperience.coverImageUrl}
        quote={loadingExperience.quote}
        subtitle={loadingExperience.subtitle}
        title={loadingExperience.title}
      >
        {children}
      </AppEntranceGate>
    </div>
  );
}
