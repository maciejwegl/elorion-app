export type MerchantLogo = {
  name: string;
  svg: string;
};

export type MerchantLogoCatalog = Record<string, MerchantLogo> & {
  other: MerchantLogo;
};

/** Finds a merchant logo by matching its configured name against the merchant name. */
export function getLogo(
  merchantName: string,
  logos: MerchantLogoCatalog,
): string {
  const normalizedMerchantName = merchantName.trim().toLocaleLowerCase();

  if (!normalizedMerchantName) {
    return logos.other.svg;
  }

  const matchingLogo = Object.values(logos).find(({ name }) => {
    const normalizedLogoName = name.trim().toLocaleLowerCase();
    return (
      normalizedLogoName.length > 0 &&
      normalizedMerchantName.includes(normalizedLogoName)
    );
  });

  return (matchingLogo ?? logos.other).svg;
}
