import { expect, test } from "vitest";
import { getPlayerRange, getSlug } from "../../util";

test("describes the player range", () => {
  expect(getPlayerRange(2, 8)).toBe("2 to 8 players");
  expect(getPlayerRange(4, undefined)).toBe("4 or more players");
  expect(getPlayerRange(undefined, 10)).toBe("Up to 10 players");
  expect(getPlayerRange(undefined, 1)).toBe("Up to 1 player");
  expect(getPlayerRange(undefined, undefined)).toBe("");
});

test.each([
  ["Out Of Context", "out-of-context"],
  ["TETR.IO", "tetrio"],
  ["What? Yes, No/Maybe!", "what-yes-nomaybe"],
  ["  Stille-Post  &  Co. ", "stille-post-co"],
  ["Pokémon 2", "pokemon-2"],
])("turns the title %j into the slug %j", (title, slug) => {
  expect(getSlug(title)).toBe(slug);
});
