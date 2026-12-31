import styles from "./gameImageWithFallback.module.css";
import { Game } from "@/data/games";
import { AspectRatio, Center, Image, Title } from "@mantine/core";
import { openGraphImageSize } from "@/util";

interface GameImageWithFallbackProps {
  game: Game;
}

const openGraphRatio = openGraphImageSize.width / openGraphImageSize.height;

export default function GameImageWithFallback({
  game,
}: GameImageWithFallbackProps) {
  if (game.thumbnail !== null) {
    return (
      <AspectRatio ratio={openGraphRatio}>
        <Image
          src={`/thumbnails/${game.thumbnail}`}
          alt={game.title}
          fallbackSrc={`https://placehold.co/600x315/25262b/c1c2c5?text=${game.title}`}
        />
      </AspectRatio>
    );
  }

  return (
    <AspectRatio ratio={openGraphRatio}>
      <Center className={styles.noImageContainer}>
        <Title order={2} size="h1" className={styles.fallbackText}>
          {game.title}
        </Title>
      </Center>
    </AspectRatio>
  );
}
