"use client";

import type { CSSProperties } from "react";
import { useCallback, useMemo, useRef } from "react";
import type { CalendarPageData, CalendarReminderCard } from "@/lib/calendar";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { BellIcon, CakeIcon, CalendarIcon, HeartIcon } from "./icons";
import { CalendarEventComposer } from "./calendar-event-composer";
import { SyncStatusBadge } from "./sync-status-badge";

type CalendarRemindersRailProps = {
  coupleId: string;
  defaultDate: string;
  reminders: CalendarPageData["reminders"];
};

function ReminderMarker({ card }: { card: CalendarReminderCard }) {
  if (card.sourceInitials) {
    return <span className="calendar-reminder-card__initials">{card.sourceInitials}</span>;
  }

  if (card.icon === "cake") {
    return <CakeIcon className="calendar-reminder-card__icon" />;
  }

  if (card.icon === "bell") {
    return <BellIcon className="calendar-reminder-card__icon" />;
  }

  if (card.icon === "heart") {
    return <HeartIcon className="calendar-reminder-card__icon" />;
  }

  return <CalendarIcon className="calendar-reminder-card__icon" />;
}

export function CalendarRemindersRail({
  coupleId,
  defaultDate,
  reminders
}: CalendarRemindersRailProps) {
  const mutationStartedRef = useRef(false);
  const subscriptions = useMemo(
    () => [
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "calendar_events"
      },
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "couple_members"
      },
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "relationship_settings"
      },
      {
        filter: `couple_id=eq.${coupleId}`,
        table: "wall_items"
      },
      {
        table: "photo_items"
      }
    ] as const,
    [coupleId]
  );
  const { beginLocalMutation, endLocalMutation, state } = useRealtimeSync({
    channelName: `calendar:${coupleId}`,
    subscriptions
  });

  const handleMutationStart = useCallback(() => {
    if (mutationStartedRef.current) {
      return;
    }

    mutationStartedRef.current = true;
    beginLocalMutation();
  }, [beginLocalMutation]);

  const handleMutationSettled = useCallback(() => {
    if (!mutationStartedRef.current) {
      return;
    }

    mutationStartedRef.current = false;
    endLocalMutation();
  }, [endLocalMutation]);

  return (
    <aside className="calendar-reminders">
      <section className="calendar-reminders__panel">
        <div className="calendar-reminders__header">
          <div className="calendar-reminders__heading">
            <div className="calendar-reminders__title-wrap">
              <span className="calendar-reminders__bell">
                <BellIcon />
              </span>
              <h2 className="calendar-reminders__title">Upcoming reminders</h2>
            </div>
            <SyncStatusBadge className="calendar-reminders__sync" state={state} />
          </div>
          <CalendarEventComposer
            defaultDate={defaultDate}
            onMutationSettled={handleMutationSettled}
            onMutationStart={handleMutationStart}
          />
        </div>

        <div className="calendar-reminders__stack">
          {reminders.cards.map((card) => (
            <article
              className={`calendar-reminder-card calendar-reminder-card--${card.emphasis}`}
              key={card.id}
            >
              <div className="calendar-reminder-card__avatar">
                <ReminderMarker card={card} />
              </div>

              <div className="calendar-reminder-card__copy">
                <div className="calendar-reminder-card__topline">
                  <h3 className="calendar-reminder-card__title">{card.title}</h3>
                  <span className="calendar-reminder-card__badge">{card.badgeLabel}</span>
                </div>

                <p className="calendar-reminder-card__description">{card.description}</p>
              </div>
            </article>
          ))}

          <aside className="calendar-reminders__sticky">
            <p className="calendar-reminders__sticky-title">{reminders.sticky.title}:</p>
            <div className="calendar-reminders__sticky-lines">
              {reminders.sticky.lines.map((line, index) => (
                <p className="calendar-reminders__sticky-line" key={`${index}-${line}`}>
                  - {line}
                </p>
              ))}
            </div>
            <CalendarIcon className="calendar-reminders__sticky-ghost" />
          </aside>
        </div>
      </section>

      <article
        className="calendar-photo-card"
        style={{ "--calendar-photo-rotation": `${reminders.photo.rotationDeg || 2}deg` } as CSSProperties}
      >
        <div className="calendar-photo-card__frame">
          <div className="calendar-photo-card__image">
            {reminders.photo.imageUrl ? (
              <img
                alt={reminders.photo.altText}
                className="calendar-photo-card__photo"
                src={reminders.photo.imageUrl}
              />
            ) : (
              <span className="calendar-photo-card__placeholder">
                {reminders.photo.placeholderLabel}
              </span>
            )}
          </div>

          <p className="calendar-photo-card__caption">{reminders.photo.title}</p>
          <p className="calendar-photo-card__subtitle">{reminders.photo.subtitle}</p>
        </div>
      </article>
    </aside>
  );
}
