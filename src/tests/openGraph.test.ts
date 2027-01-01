import { expect, Page, test } from "@playwright/test";
import { games } from "../data/games";

// How the images look is covered by the unit tests.

const meta = (page: Page, property: string) =>
  page.locator(`meta[property="${property}"], meta[name="${property}"]`);

/** The absolute url contains the deployed domain, so only its path is used. */
async function imagePath(page: Page, property = "og:image") {
  const content = await meta(page, property).getAttribute("content");
  const { pathname, search } = new URL(content!);
  return pathname + search;
}

test("home page uses the static preview image", async ({ page }) => {
  await page.goto("/");
  expect(await imagePath(page)).toBe("/opengraph-image.png");
});

for (const game of games) {
  test(`preview of ${game.title}`, async ({ page, request }) => {
    await page.goto(`/game/${game.slug}`);
    const title = `Social Games - ${game.title}`;
    // The description of the site, from the root layout.
    const siteDescription = await meta(page, "description").getAttribute(
      "content"
    );

    await expect(meta(page, "og:title")).toHaveAttribute("content", title);
    await expect(meta(page, "og:description")).toHaveAttribute(
      "content",
      `Discover ${game.title} in Social Games - ${siteDescription}`
    );
    await expect(meta(page, "og:url")).toHaveAttribute(
      "content",
      new RegExp(`/game/${game.slug}$`)
    );
    await expect(meta(page, "og:image:alt")).toHaveAttribute("content", title);
    await expect(meta(page, "twitter:image:alt")).toHaveAttribute(
      "content",
      title
    );
    const path = await imagePath(page);
    expect(path).toContain(`/game/${game.slug}/opengraph-image`);
    expect(await imagePath(page, "twitter:image")).toBe(path);

    const image = await request.get(path);
    expect(image.headers()["content-type"]).toBe("image/png");
    // Generated at build time, not on request.
    expect(image.headers()["x-nextjs-cache"]).toBe("HIT");
  });
}

test("unknown game has no preview image", async ({ request }) => {
  const image = await request.get("/game/unknown/opengraph-image");
  expect(image.status()).toBe(404);
});
