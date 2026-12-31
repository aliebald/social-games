import { games } from "@/data/games";
import GamesPage from "@/app/page";
import { redirect } from "next/navigation";

export function generateStaticParams() {
  return games.map(({ id }) => ({ id }));
}

/** The games list, with the details of the game in the path opened. */
export default async function GamePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!games.some((game) => game.id === id)) {
    redirect("/");
  }

  return <GamesPage />;
}
