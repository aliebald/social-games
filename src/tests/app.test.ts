import { expect, Page, test } from "@playwright/test";
import { games } from "../data/games";

const mobile = { width: 375, height: 812 };

const cards = (page: Page) => page.locator("main .mantine-Card-root");
const dialog = (page: Page) => page.locator('[aria-modal="true"]');

async function open(page: Page) {
  await page.goto("/");
  await settle(page);
}

/** Waits for lazy loaded images and the card animations. */
async function settle(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images, (image) => {
        image.loading = "eager";
        return image.decode();
      })
    )
  );
  // Removed cards have a negative z-index until their exit animation is done.
  await expect(page.locator('main [style*="z-index: -1"]')).toHaveCount(0);
  for (const card of await cards(page).all()) {
    await expect(card).toHaveCSS("opacity", "1");
  }
}

/** Compares a screenshot, ignoring the year in the footer. */
async function expectScreenshot(page: Page, name: string) {
  await expect(page).toHaveScreenshot(`${name}.png`, {
    mask: [page.getByText("©")],
  });
}

/** The page itself does not scroll, so grow the viewport to see everything. */
async function showWholeContent(page: Page) {
  const height = await page
    .locator("main")
    .evaluate((main) => main.parentElement!.scrollHeight);
  await page.setViewportSize({ width: page.viewportSize()!.width, height });
}

test("desktop page", async ({ page }) => {
  await open(page);
  await expect(cards(page)).toHaveCount(games.length);
  await showWholeContent(page);
  await expectScreenshot(page, "page-desktop");
});

test("mobile page", async ({ page }) => {
  await page.setViewportSize(mobile);
  await open(page);
  await showWholeContent(page);
  await expectScreenshot(page, "page-mobile");
});

// Below 380px the footer is higher and stacks its content.
test("narrow footer", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await open(page);
  await page
    .locator("main")
    .evaluate((main) => main.parentElement!.scrollTo(0, 1e6));
  await expectScreenshot(page, "footer-narrow");
});

test("filtering and resetting", async ({ page }) => {
  await open(page);
  const playerCount = page.getByLabel("Player count", { exact: true });
  const matching = games.filter(
    ({ minPlayers = 4, maxPlayers = 4 }) => minPlayers <= 4 && maxPlayers >= 4
  );

  await playerCount.fill("4");
  await expect(cards(page)).toHaveCount(matching.length);
  await playerCount.blur();
  await settle(page);
  await expectScreenshot(page, "filtered");

  await page.getByRole("button", { name: "Reset Filter" }).click();
  await expect(cards(page)).toHaveCount(games.length);
});

test("game details open and close", async ({ page }) => {
  await page.setViewportSize(mobile);
  await open(page);

  await cards(page).first().locator("p").last().click();
  await expect(dialog(page)).toContainText(games[0].title);
  await page.mouse.move(0, 0);
  await expectScreenshot(page, "details-mobile");

  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
});

test("open game details are kept in the url", async ({ page }) => {
  await open(page);

  await cards(page).first().locator("p").last().click();
  await expect(page).toHaveURL(`/game/${games[0].slug}`);

  await page.reload();
  await expect(dialog(page)).toContainText(games[0].title);

  await page.keyboard.press("Escape");
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL("/");
});

test("game path opens the details with images", async ({ page }) => {
  await page.goto(`/game/${games[0].slug}`);
  await expect(dialog(page)).toContainText(games[0].title);
  // Fails for images which do not load, e.g. due to a relative url.
  await settle(page);
});

test("unknown game path redirects to the list", async ({ page }) => {
  await page.goto("/game/unknown");
  await expect(page).toHaveURL("/");
});

test("tag description on hover", async ({ page }) => {
  await open(page);
  await cards(page).locator(".mantine-Badge-root").first().hover();
  await expect(page.locator(".mantine-Popover-dropdown")).toBeVisible();
  await expectScreenshot(page, "tag-popover");
});
