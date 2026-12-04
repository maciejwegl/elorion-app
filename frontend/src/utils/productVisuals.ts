import {
  accountCardBackgrounds,
  accountVisuals,
  cardVisuals,
  loanVisuals,
} from "../services/data";

type IconVisual = { icon: string };
type CardVisual = { image: string };
type BackgroundVisual = { background: string };

const accountIcons: Record<string, IconVisual> = accountVisuals;
const accountBackgrounds: Record<string, BackgroundVisual> =
  accountCardBackgrounds;
const loanIcons: Record<string, IconVisual> = loanVisuals;
const cardImages: Record<string, CardVisual> = cardVisuals;

function getIcon(
  productType: string,
  visuals: Record<string, IconVisual>,
): string | null {
  return visuals[productType]?.icon ?? null;
}

export function getAccountIcon(account: { productType: string }) {
  return getIcon(account.productType, accountIcons);
}

export function getAccountCardBackground(account: {
  productType: string;
}): string | undefined {
  return accountBackgrounds[account.productType]?.background;
}

export function getLoanIcon(loan: { productType: string }) {
  return getIcon(loan.productType, loanIcons);
}

export function getCardVisual(card: {
  productType: string;
  network: string;
  designId: string;
}): string | null {
  const type = card.productType.split("-")[0];
  const key = `${type}-${card.network}-${card.designId}`;
  const visual = cardImages[key] ?? Object.values(cardImages)[0];

  return visual?.image ?? null;
}
