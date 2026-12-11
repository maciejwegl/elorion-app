const IBAN_LENGTHS: Record<string, number> = {
  AL: 28,
  AD: 24,
  AT: 20,
  AZ: 28,
  BH: 22,
  BE: 16,
  BA: 20,
  BR: 29,
  BG: 22,
  CR: 22,
  HR: 21,
  CY: 28,
  CZ: 24,
  DK: 18,
  DO: 28,
  EE: 20,
  FO: 18,
  FI: 18,
  FR: 27,
  GE: 22,
  DE: 22,
  GI: 23,
  GR: 27,
  GL: 18,
  GT: 28,
  HU: 28,
  IS: 26,
  IE: 22,
  IL: 23,
  IT: 27,
  JO: 30,
  KZ: 20,
  XK: 20,
  KW: 30,
  LV: 21,
  LB: 28,
  LI: 21,
  LT: 20,
  LU: 20,
  MK: 19,
  MT: 31,
  MR: 27,
  MU: 30,
  MC: 27,
  MD: 24,
  ME: 22,
  NL: 18,
  NO: 15,
  PK: 24,
  PS: 29,
  PL: 28,
  PT: 25,
  QA: 29,
  RO: 24,
  SM: 27,
  SA: 24,
  RS: 22,
  SK: 24,
  SI: 19,
  ES: 24,
  SE: 24,
  CH: 21,
  TL: 23,
  TN: 24,
  TR: 26,
  AE: 23,
  GB: 22,
  VG: 24,
};

export function validateIBAN(value: string): string {
  const iban = value.replace(/\s/g, "").toUpperCase();

  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) {
    return "wrong_format";
  }

  const countryCode = iban.slice(0, 2);
  const expectedLength = IBAN_LENGTHS[countryCode];

  if (!expectedLength) {
    return "invalid_country_code";
  }

  if (iban.length !== expectedLength) {
    return "invalid_length";
  }

  // Przeniesienie pierwszych czterech znakĂłw na koniec.
  const rearranged = iban.slice(4) + iban.slice(0, 4);

  // Zamiana liter na wartoĹ›ci liczbowe:
  // A = 10, B = 11, ..., Z = 35.
  const numericIban = [...rearranged]
    .map((character) => {
      const code = character.charCodeAt(0);

      if (code >= 65 && code <= 90) {
        return String(code - 55);
      }

      return character;
    })
    .join("");

  // Obliczenie modulo 97 bez konwersji caĹ‚ego IBAN na Number.
  let remainder = 0;

  for (const digit of numericIban) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }

  if (remainder !== 1) {
    return "wrong_checksum";
  }

  return "";
}
