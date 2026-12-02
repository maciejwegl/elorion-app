export type Card = {
  id: string;
  name: string;
  productType: string;
  designId: string;
  network: string;
  linkedAccountId: string;
  maskedNumber: string;
  lastFourDigits: string;
  expiryDate: string;
  status: string;
  creditLimit: number | null;
  availableCredit: number | null;
};
