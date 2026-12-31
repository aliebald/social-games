import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { DEFAULT_THEME, mergeMantineTheme, rgba } from "@mantine/core";
import sharp from "sharp";
import { Game } from "@/data/games";
import theme from "@/theme";
import { openGraphImageSize as size, getPlayerRange } from "@/util";

// The image renderer knows no CSS variables, so the colors are taken directly.
const { colors, primaryColor, primaryShade, white, black } = mergeMantineTheme(
  DEFAULT_THEME,
  theme
);
const primary = colors[primaryColor];
const { dark } = colors;
// The color of filled elements without an own color, like on the site.
const filled =
  primary[typeof primaryShade === "number" ? primaryShade : primaryShade.dark];

const footerHeight = 150;
const gameHeight = size.height - footerHeight;

const fontFile = (weight: string) =>
  readFile(
    join(
      process.cwd(),
      "node_modules/@expo-google-fonts/open-sans",
      weight,
      `OpenSans_${weight}.ttf`
    )
  );

/** The image renderer only supports some formats, e.g. not webp. */
async function thumbnailUri(thumbnail: string) {
  const png = await sharp(join(process.cwd(), "public/thumbnails", thumbnail))
    .resize(500, 263)
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function iconUri() {
  const svg = await readFile(join(process.cwd(), "public/favicon.svg"));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/** The tilted card on the left, showing the game like the site's game cards. */
function Thumbnail({ game, src }: { game: Game; src: string | null }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 55,
        top: (gameHeight - 273) / 2,
        width: 510,
        height: 273,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        transform: "rotate(-6.5deg)",
        background: dark[6],
        border: `5px solid ${primary[3]}`,
        borderRadius: 28,
        boxShadow: `0 16px 40px ${rgba(black, 0.55)}`,
        fontSize: 72,
        fontWeight: 700,
      }}
    >
      {src === null ? (
        <div
          style={{
            display: "block",
            padding: "0 30px",
            textAlign: "center",
            lineClamp: 2,
            wordBreak: "break-word",
          }}
        >
          {game.title}
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          src={src}
          width={500}
          height={263}
          style={{ borderRadius: 23 }}
        />
      )}
    </div>
  );
}

/** The tags of the game, like the badges on the site's game cards. */
function TagBadges({ tags }: { tags: Game["tags"] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
      {tags.map((tag) => (
        <div
          key={tag.id}
          style={{
            display: "flex",
            padding: "4px 14px",
            borderRadius: 6,
            background: tag.color ?? filled,
            fontSize: 20,
            fontWeight: 700,
            textTransform: "uppercase",
          }}
        >
          {tag.title}
        </div>
      ))}
    </div>
  );
}

/** Title, description, player count and tags of the game, next to the card. */
function Details({ game }: { game: Game }) {
  const playerRange = getPlayerRange(game.minPlayers, game.maxPlayers);

  return (
    <div
      style={{
        position: "absolute",
        left: 620,
        top: 0,
        width: 540,
        height: gameHeight,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontSize: game.title.length > 11 ? 64 : 80,
          fontWeight: 800,
          lineHeight: 1.15,
          display: "block",
          lineClamp: 2,
          wordBreak: "break-word",
        }}
      >
        {game.title}
      </div>
      <div
        style={{
          marginTop: 14,
          fontSize: 29,
          lineHeight: 1.45,
          color: dark[0],
          // Clamping only works for blocks.
          display: "block",
          lineClamp: 3,
        }}
      >
        {game.description.trim().split("\n")[0]}
      </div>
      {playerRange !== "" && (
        <div style={{ marginTop: 18, fontSize: 27, color: dark[2] }}>
          {playerRange}
        </div>
      )}
      <TagBadges tags={game.tags} />
    </div>
  );
}

/** Tells what the site is, for those who only see the link to a game. */
function SiteFooter({ iconSrc }: { iconSrc: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        width: size.width,
        height: footerHeight,
        display: "flex",
        alignItems: "center",
        paddingLeft: 56,
        background: dark[6],
        borderTop: `2px solid ${dark[4]}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src={iconSrc} width={84} height={84} />
      <div style={{ marginLeft: 22, fontSize: 44, fontWeight: 800 }}>
        Social Games
      </div>
      <div
        style={{
          width: 2,
          height: 80,
          marginLeft: 32,
          marginRight: 32,
          background: dark[4],
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 30,
          lineHeight: 1.4,
          color: dark[0],
        }}
      >
        <span>Collection of free multiplayer games</span>
        <span>you can play together in the browser</span>
      </div>
    </div>
  );
}

/** Preview of a single game, with the site as footer. */
export default async function gameImage(game: Game) {
  const [thumbnailSrc, iconSrc, regular, bold, extraBold] = await Promise.all([
    game.thumbnail === null ? null : thumbnailUri(game.thumbnail),
    iconUri(),
    fontFile("400Regular"),
    fontFile("700Bold"),
    fontFile("800ExtraBold"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        color: white,
        fontFamily: "Open Sans",
        backgroundColor: dark[7],
        backgroundImage: `radial-gradient(circle at 22% 38%, ${rgba(primary[6], 0.5)} 0%, ${rgba(primary[6], 0.18)} 35%, ${rgba(primary[6], 0)} 70%)`,
      }}
    >
      <Thumbnail game={game} src={thumbnailSrc} />
      <Details game={game} />
      <SiteFooter iconSrc={iconSrc} />
    </div>,
    {
      ...size,
      fonts: [
        { name: "Open Sans", weight: 400, data: regular },
        { name: "Open Sans", weight: 700, data: bold },
        { name: "Open Sans", weight: 800, data: extraBold },
      ],
    }
  );
}
