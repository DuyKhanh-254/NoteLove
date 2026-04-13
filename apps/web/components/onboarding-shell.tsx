import { CreateCoupleForm } from "./create-couple-form";
import { JoinCoupleForm } from "./join-couple-form";
import { ScrapbookStickyNote } from "./scrapbook-primitives";

type OnboardingShellProps = {
  defaultDisplayName?: string | undefined;
  email: string;
};

export function OnboardingShell({ defaultDisplayName, email }: OnboardingShellProps) {
  return (
    <main className="onboarding-shell">
      <section className="paper-panel onboarding-shell__intro">
        <div>
          <p className="section-eyebrow">Shared couple onboarding</p>
          <h1 className="section-title">One space. Two people. Everything couple-scoped.</h1>
          <p className="section-copy">
            Signed in as <strong>{email}</strong>. Create your shared memory wall or join with an
            invite code. Access stays locked to the two members of that couple space through database
            policies, not UI trust.
          </p>
        </div>

        <div className="onboarding-shell__note">
          <ScrapbookStickyNote
            body="Your partner joins with the invite code. A third unrelated user cannot read the same space."
            caption="Phase 2 security posture"
          />
        </div>
      </section>

      <section className="onboarding-shell__grid">
        <CreateCoupleForm defaultDisplayName={defaultDisplayName} />
        <JoinCoupleForm defaultDisplayName={defaultDisplayName} />
      </section>
    </main>
  );
}
