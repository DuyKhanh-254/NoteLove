import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migrationPath =
  "d:/Computional thinking/Noel for paaa/MemoryNote/ka-app/supabase/migrations/202604120002_phase2_couple_auth_security.sql";
const migrationSql = readFileSync(migrationPath, "utf8");

function expectSqlMatch(pattern: RegExp) {
  expect(migrationSql).toMatch(pattern);
}

describe("couple-scoped permissions", () => {
  it("forces RLS on the shared couple tables", () => {
    expectSqlMatch(/alter table public\.couples enable row level security;/);
    expectSqlMatch(/alter table public\.couples force row level security;/);
    expectSqlMatch(/alter table public\.wall_items enable row level security;/);
    expectSqlMatch(/alter table public\.wall_items force row level security;/);
    expectSqlMatch(/alter table public\.calendar_events enable row level security;/);
    expectSqlMatch(/alter table public\.calendar_events force row level security;/);
  });

  it("guards couple-owned rows through membership-aware policies", () => {
    expectSqlMatch(
      /create policy "wall_items_select_member"[\s\S]*using \(public\.is_couple_member\(couple_id\)\);/
    );
    expectSqlMatch(
      /create policy "calendar_events_select_member"[\s\S]*using \(public\.is_couple_member\(couple_id\)\);/
    );
    expectSqlMatch(
      /create policy "relationship_settings_select_member"[\s\S]*using \(public\.is_couple_member\(couple_id\)\);/
    );
  });

  it("secures note and photo subtype rows through parent wall-item access", () => {
    expectSqlMatch(
      /create policy "note_items_select_member"[\s\S]*using \(public\.can_access_wall_item\(wall_item_id\)\);/
    );
    expectSqlMatch(
      /create policy "photo_items_select_member"[\s\S]*using \(public\.can_access_wall_item\(wall_item_id\)\);/
    );
  });

  it("keeps storage access couple-scoped for uploaded media", () => {
    expectSqlMatch(
      /create policy "couple_media_select_member"[\s\S]*public\.is_couple_member\(public\.storage_object_couple_id\(name\)\)/
    );
    expectSqlMatch(
      /create policy "couple_media_insert_member"[\s\S]*public\.is_couple_member\(public\.storage_object_couple_id\(name\)\)/
    );
  });
});
