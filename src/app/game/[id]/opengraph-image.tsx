import { notFound } from "next/navigation";
import { games } from "@/data/games";
import gameImage from "@/organisms/gameImage/gameImage";

// All images are generated at build time. Their tags in the page are set by
// `generateMetadata` of the page, as a static `alt` cannot name the game.
export const dynamicParams = false;

export function generateStaticParams() {
  return games.map(({ id }) => ({ id }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const game = games.find((game) => game.id === id);
  if (game === undefined) {
    notFound();
  }

  return gameImage(game);
}
