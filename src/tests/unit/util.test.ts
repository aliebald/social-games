import { expect, test } from "vitest";
import { getPlayerRange } from "../../util";

test("describes the player range", () => {
  expect(getPlayerRange(2, 8)).toBe("2 to 8 players");
  expect(getPlayerRange(4, undefined)).toBe("4 or more players");
  expect(getPlayerRange(undefined, 10)).toBe("Up to 10 players");
  expect(getPlayerRange(undefined, 1)).toBe("Up to 1 player");
  expect(getPlayerRange(undefined, undefined)).toBe("");
});
