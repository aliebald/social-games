import { notFound } from "next/navigation";
import { findGameBySlug, games } from "@/data/games";
import gameImage from "@/organisms/gameImage/gameImage";

// All images are generated at build time. Their tags in the page are set by
// `generateMetadata` of the page, as a static `alt` cannot name the game.
export const dynamicParams = false;

export function generateStaticParams() {
  return games.map(({ slug }) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = findGameBySlug(slug);
  if (game === undefined) {
    notFound();
  }

  return gameImage(game);
}
