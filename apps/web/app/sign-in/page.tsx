import { redirect } from "next/navigation";
import { LoadingMotif } from "@/components/loading-motif";
import { SignInCard } from "@/components/sign-in-card";
import { SiteHeader } from "@/components/site-header";
import { ScrapbookStickyNote } from "@/components/scrapbook-primitives";
import { getSignedInUser } from "@/lib/auth/viewer";

type SignInPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const user = await getSignedInUser();

  if (user) {
    redirect("/app");
  }

  const resolvedSearchParams = await searchParams;

  return (
    <div className="page-shell">
      <SiteHeader activeSection="wall" />
      <main className="auth-shell">
        <section className="auth-shell__grid">
          <SignInCard initialMessage={resolvedSearchParams.error ?? null} />

          <div className="auth-shell__visuals">
            <LoadingMotif />
            <div className="auth-shell__note">
              <ScrapbookStickyNote
                body="Phase 2 keeps the romantic shell intact while the wall becomes real, authenticated, and couple-scoped."
                caption="Desktop-first auth flow"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
