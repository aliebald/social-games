import { expect, test } from "vitest";
import { games } from "../../data/games";

// The game images know no Mantine color names. A name like `grape` fails the
// build, and one which CSS knows too, like `teal`, looks different than on the
// site.
test.each(games)("tags of $title use 6-digit hex colors", ({ tags }) => {
  for (const tag of tags) {
    if (tag.color !== undefined) {
      expect(tag.color, `color of the tag ${tag.title}`).toMatch(
        /^#[0-9a-f]{6}$/i
      );
    }
  }
});

// The slug of the title is the url of the game.
test("every game has its own url", () => {
  const slugs = games.map(({ slug }) => slug);

  expect(slugs).not.toContain("");
  expect(slugs.filter((slug, i) => slugs.indexOf(slug) !== i)).toEqual([]);
});
