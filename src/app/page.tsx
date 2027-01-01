"use client";

import GamesGrid from "@/organisms/gamesGrid/gamesGrid";
import { Container } from "@mantine/core";
import { findGameBySlug, Game, games } from "@/data/games";
import { useState } from "react";
import { usePathname } from "next/navigation";
import GameDetailsModal from "@/organisms/gameDetailsModal/gameDetailsModal";
import GamesFilter from "@/molecules/gamesFilter/gamesFilter";

const gamePath = "/game/";

/** Next.js syncs `usePathname` with the native history API. */
const openGameDetails = (game: Game) =>
  window.history.pushState(null, "", gamePath + game.slug);

const closeGameDetails = () => window.history.pushState(null, "", "/");

/** Shows the details of the game given in the url. */
function RoutedGameDetailsModal() {
  const pathname = usePathname();
  const game = pathname.startsWith(gamePath)
    ? (findGameBySlug(pathname.slice(gamePath.length)) ?? null)
    : null;

  // Keep last gameDetails for close animation of modal. Starting with any game
  // mounts the modal closed, so that the first opening is animated too.
  const [lastGame, setLastGame] = useState(game ?? games[0]);
  if (game !== null && game !== lastGame) {
    setLastGame(game);
  }

  return (
    <GameDetailsModal
      game={lastGame}
      open={game !== null}
      onClose={closeGameDetails}
    />
  );
}

export default function GamesPage() {
  const [filteredGames, setFilteredGames] = useState<Game[]>([]);

  return (
    <Container size={1920}>
      <GamesFilter games={games} setFilteredGames={setFilteredGames} />
      <GamesGrid games={filteredGames} openDetails={openGameDetails} />
      <RoutedGameDetailsModal />
    </Container>
  );
}
