export function getRandomArrayElement<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getRandomArrayElements<T>(arr: T[], max?: number) {
  const maxNum = Math.min(arr.length, max ?? arr.length);
  const num = Math.floor(Math.random() * Math.min(arr.length, maxNum));
  const shuffled = arr.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, num);
}

/**
 * Turns a title into a url segment of only a-z, 0-9 and hyphens. Spaces and
 * hyphens separate words, accents are removed and other characters dropped.
 */
export function getSlug(title: string) {
  return title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .join("-");
}

export const openGraphImageSize = { width: 1200, height: 630 };

export function getPlayerRange(minPlayers?: number, maxPlayers?: number) {
  if (minPlayers === undefined && maxPlayers === undefined) return "";
  if (minPlayers === undefined) {
    return `Up to ${maxPlayers} player${getPluralS(maxPlayers!)}`;
  }
  if (maxPlayers === undefined) {
    return `${minPlayers} or more players`;
  }
  return `${minPlayers} to ${maxPlayers} players`;
}

function getPluralS(num: number) {
  return num === 0 || num > 1 ? "s" : "";
}
