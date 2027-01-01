import type { Metadata, ResolvingMetadata } from "next";
import { findGameBySlug, games } from "@/data/games";
import GamesPage from "@/app/page";
import { redirect } from "next/navigation";
import { openGraphImageSize } from "@/util";

interface GamePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return games.map(({ slug }) => ({ slug }));
}

/** Link preview of the game. The image is drawn by `opengraph-image.tsx`. */
export async function generateMetadata(
  { params }: GamePageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const game = findGameBySlug(slug);
  if (game === undefined) {
    return {};
  }

  // The description of the site, from the root layout.
  const { description } = await parent;

  const title = `Social Games - ${game.title}`;

  // Replaces the whole `openGraph` object of the layout.
  return {
    openGraph: {
      title,
      description: `Discover ${game.title} in Social Games - ${description}`,
      url: `/game/${slug}`,
      type: "website",
      images: {
        url: `/game/${slug}/opengraph-image`,
        type: "image/png",
        alt: title,
        ...openGraphImageSize,
      },
    },
  };
}

/** The games list, with the details of the game in the path opened. */
export default async function GamePage({ params }: GamePageProps) {
  const { slug } = await params;
  if (findGameBySlug(slug) === undefined) {
    redirect("/");
  }

  return <GamesPage />;
}
