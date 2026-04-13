import { formatInviteCodeForDisplay } from "@ka/data";
import type { Tables } from "@ka/types";
import { signOutAction } from "@/app/app/actions";
import { ScrapbookStickyNote } from "./scrapbook-primitives";

type WorkspaceSummaryProps = {
  couple: Tables<"couples">;
  currentUserId: string;
  members: Tables<"couple_members">[];
  relationshipSettings: Tables<"relationship_settings">;
};

function formatLongDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function WorkspaceSummary({
  couple,
  currentUserId,
  members,
  relationshipSettings
}: WorkspaceSummaryProps) {
  const isWaitingForPartner = members.length < 2;

  return (
    <section className="workspace-summary">
      <div className="workspace-summary__card">
        <p className="section-eyebrow">Live couple space</p>
        <h2 className="preview-title">{couple.title}</h2>
        <p className="section-copy">
          Relationship start date: {formatLongDate(relationshipSettings.relationship_start_date)}
        </p>

        <div className="workspace-summary__invite">
          <span className="workspace-summary__invite-label">Invite code</span>
          <strong className="workspace-summary__invite-code">
            {formatInviteCodeForDisplay(couple.invite_code)}
          </strong>
          <p className="home-meta">
            {isWaitingForPartner
              ? "Share this code with your partner so they can join the same couple space."
              : "Both members are connected. This code is still couple-scoped and protected by RLS."}
          </p>
        </div>

        <div className="workspace-summary__members">
          {members.map((member) => (
            <div className="workspace-summary__member" key={member.id}>
              <span className="workspace-summary__member-role">{member.member_role}</span>
              <strong>{member.display_name}</strong>
              <span>{member.user_id === currentUserId ? "You" : "Partner"}</span>
            </div>
          ))}
        </div>

        <form action={signOutAction}>
          <button className="secondary-cta secondary-cta--wide" type="submit">
            Sign out
          </button>
        </form>
      </div>

      {isWaitingForPartner ? (
        <ScrapbookStickyNote
          body="The wall is private already. It becomes shared the moment your partner joins with this code."
          caption="Waiting for partner"
        />
      ) : null}
    </section>
  );
}
