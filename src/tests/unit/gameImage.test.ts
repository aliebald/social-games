import { expect, test } from "vitest";
import { DEFAULT_THEME, mergeMantineTheme } from "@mantine/core";
import sharp from "sharp";
import { Game, games } from "../../data/games";
import { tags } from "../../data/tags";
import gameImage from "../../organisms/gameImage/gameImage";
import theme from "../../theme";

const { colors, primaryColor, primaryShade } = mergeMantineTheme(
  DEFAULT_THEME,
  theme
);
/** The color of tags without an own color. */
const filled =
  colors[primaryColor][
    typeof primaryShade === "number" ? primaryShade : primaryShade.dark
  ];

type Area = [left: number, top: number, width: number, height: number];

async function render(game: Game) {
  const image = await gameImage(game);
  return Buffer.from(await image.arrayBuffer());
}

/** The hex colors of all pixels in an area of a png. */
async function pixels(png: Buffer, [left, top, width, height]: Area) {
  const data = await sharp(png)
    .extract({ left, top, width, height })
    .ensureAlpha()
    .raw()
    .toBuffer();
  return Array.from(
    { length: data.length / 4 },
    (_, i) => `#${data.toString("hex", i * 4, i * 4 + 3)}`
  );
}

/** Text which does not fit next to the card reaches into these margins. */
async function expectTextInsideMargins(png: Buffer) {
  const margins: Record<string, Area> = {
    top: [620, 0, 540, 24],
    right: [1165, 0, 35, 478],
    bottom: [620, 462, 540, 16],
  };
  for (const [name, area] of Object.entries(margins)) {
    // Only the dark background, no light text.
    const red = (await pixels(png, area)).map((color) =>
      parseInt(color.slice(1, 3), 16)
    );
    expect(Math.max(...red), `${name} margin`).toBeLessThan(80);
  }
}

for (const game of games) {
  test(`image of ${game.title}`, async () => {
    const png = await render(game);
    const { format, width, height } = await sharp(png).metadata();
    expect([format, width, height]).toEqual(["png", 1200, 630]);

    // The card shows the thumbnail or the title, so it is not one plain color.
    const card = await pixels(png, [210, 190, 200, 100]);
    expect(new Set(card).size).toBeGreaterThan(1);

    const details = new Set(await pixels(png, [620, 250, 540, 210]));
    for (const tag of game.tags) {
      expect(details, tag.title).toContain((tag.color ?? filled).toLowerCase());
    }

    await expectTextInsideMargins(png);
  });
}

const extremeGame: Game = {
  title: "Extreme",
  slug: "extreme",
  description: "A very long description which goes on and on. ".repeat(20),
  websiteUrl: "https://example.com",
  thumbnail: "haxball.png",
  minPlayers: 2,
  maxPlayers: 8,
  // Two rows, more than any game has so far.
  tags: [
    tags.socialDeduction,
    tags.geography,
    tags.collection,
    tags.guessing,
    tags.teams,
    tags.draw,
  ],
};

for (const title of ["Schiffeversenken", "Keep Talking and Nobody Explodes"]) {
  test(`long title stays in the card without thumbnail: ${title}`, async () => {
    const png = await render({ ...extremeGame, title, thumbnail: null });
    // Strips just inside the left and right border of the tilted card.
    for (const area of [
      [68, 215, 14, 75],
      [538, 190, 14, 75],
    ] satisfies Area[]) {
      const red = (await pixels(png, area)).map((color) =>
        parseInt(color.slice(1, 3), 16)
      );
      expect(Math.max(...red)).toBeLessThan(80);
    }
  });
}

test.each([
  ["name", { title: "Other" }],
  ["description", { description: "Something else." }],
  ["player count", { maxPlayers: 9 }],
])("shows the %s of the game", async (_, change) => {
  const text: Area = [620, 0, 540, 478];
  const [original, changed] = await Promise.all(
    [extremeGame, { ...extremeGame, ...change }].map(async (game) =>
      pixels(await render(game), text)
    )
  );
  expect(changed).not.toEqual(original);
});

test("ignores line breaks before the description", async () => {
  const [plain, padded] = await Promise.all(
    ["Short text.", "\n\nShort text."].map((description) =>
      render({ ...extremeGame, description })
    )
  );
  expect(padded.equals(plain)).toBe(true);
});

for (const title of [
  "Cards Against Humanity Online Party Edition",
  "Keep Talking and Nobody Explodes",
  "Schiffeversenkenmeisterschaft",
]) {
  test(`long title stays in place: ${title}`, async () => {
    await expectTextInsideMargins(await render({ ...extremeGame, title }));
  });
}

test("all game images show the same site footer", async () => {
  const footer: Area = [0, 490, 1200, 140];
  const [first, second] = await Promise.all(
    games.slice(0, 2).map(async (game) => pixels(await render(game), footer))
  );

  expect(first).toEqual(second);
  // Not only a plain background, but also the icon and the text.
  expect(new Set(first).size).toBeGreaterThan(50);
  expect(first.at(-1200)).toBe(theme.colors!.dark![6].toLowerCase());
});
