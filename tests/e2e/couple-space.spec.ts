import { expect, test } from "@playwright/test";
import { getE2EEnv, skipIfMissing } from "./helpers/env";

const env = getE2EEnv();

test("sign-in request flow submits the magic-link form", async ({ page }) => {
  skipIfMissing("sign-in request flow", env.signInEmail ? [] : ["E2E_SIGN_IN_EMAIL"]);

  await page.goto(`${env.baseURL}/sign-in`);
  await page.getByLabel("Email").fill(env.signInEmail ?? "");
  await page.getByRole("button", { name: "Send sign-in link" }).click();

  await expect(page.getByText("Check your email for the secure sign-in link.")).toBeVisible();
});

test.describe.serial("shared couple space flow", () => {
  test("create, join, sync, drag, and open calendar", async ({ browser }) => {
    skipIfMissing(
      "shared couple space flow",
      [
        !env.primaryStorageState ? "E2E_PRIMARY_STORAGE_STATE" : null,
        !env.secondaryStorageState ? "E2E_SECONDARY_STORAGE_STATE" : null
      ].filter((value): value is string => Boolean(value))
    );

    const primaryContext = await browser.newContext({
      baseURL: env.baseURL,
      storageState: env.primaryStorageState
    });
    const secondaryContext = await browser.newContext({
      baseURL: env.baseURL,
      storageState: env.secondaryStorageState
    });

    const primaryPage = await primaryContext.newPage();
    const secondaryPage = await secondaryContext.newPage();

    await primaryPage.goto("/app");
    await primaryPage.getByLabel("Your display name").first().fill("Primary Tester");
    await primaryPage.getByLabel("Couple space name").fill("K&A E2E");
    await primaryPage.getByLabel("Relationship start date").fill("2024-04-15");
    await primaryPage.getByTestId("create-couple-submit").click();

    await expect(primaryPage.getByTestId("memory-wall-board")).toBeVisible();
    const inviteText = await primaryPage.getByTestId("memory-wall-empty-state").textContent();
    const inviteCodeMatch = inviteText?.match(/[A-Z0-9]{4}\s?[A-Z0-9]{4}/);

    expect(inviteCodeMatch?.[0]).toBeTruthy();

    await secondaryPage.goto("/app");
    await secondaryPage.getByLabel("Your display name").nth(1).fill("Secondary Tester");
    await secondaryPage.getByLabel("Invite code").fill((inviteCodeMatch?.[0] ?? "").replace(/\s+/g, ""));
    await secondaryPage.getByTestId("join-couple-submit").click();

    await expect(secondaryPage.getByTestId("memory-wall-board")).toBeVisible();

    await primaryPage.getByRole("button", { name: "Add new note" }).click();
    await primaryPage.getByLabel("Body").fill("E2E note from the shared wall.");
    await primaryPage.getByTestId("memory-wall-note-submit").click();

    await expect(primaryPage.getByText("E2E note from the shared wall.")).toBeVisible();
    await expect(secondaryPage.getByText("E2E note from the shared wall.")).toBeVisible();

    await primaryPage.getByRole("button", { name: "Add new picture" }).click();
    await primaryPage.getByLabel("Photo file").setInputFiles("tests/e2e/fixtures/test-photo.svg");
    await primaryPage.getByLabel("Alt text").fill("E2E instant print");
    await primaryPage.getByLabel("Date text").fill("Apr 13, 2026");
    await primaryPage.getByTestId("memory-wall-photo-submit").click();

    const firstItem = primaryPage.locator('[data-testid^="wall-item-"]').first();
    await expect(firstItem).toBeVisible();

    const itemBox = await firstItem.boundingBox();
    if (!itemBox) {
      throw new Error("Expected a draggable wall item bounding box.");
    }

    await primaryPage.mouse.move(itemBox.x + itemBox.width / 2, itemBox.y + itemBox.height / 2);
    await primaryPage.mouse.down();
    await primaryPage.mouse.move(itemBox.x + itemBox.width / 2 + 120, itemBox.y + itemBox.height / 2 + 80, {
      steps: 8
    });
    await primaryPage.mouse.up();

    await primaryPage.getByRole("link", { name: "Calendar" }).click();
    await expect(primaryPage.getByTestId("calendar-page")).toBeVisible();

    await primaryContext.close();
    await secondaryContext.close();
  });
});
