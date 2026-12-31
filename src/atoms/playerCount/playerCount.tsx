import { MantineSize, Text } from "@mantine/core";
import { getPlayerRange } from "@/util";

interface PlayerCountProps {
  minPlayers?: number;
  maxPlayers?: number;
  size?: MantineSize;
}

export default function PlayerCount({
  minPlayers,
  maxPlayers,
  size = "sm",
}: PlayerCountProps) {
  if (minPlayers === undefined && maxPlayers === undefined) return <></>;

  return (
    <Text size={size} c="dimmed">
      {getPlayerRange(minPlayers, maxPlayers)}
    </Text>
  );
}
