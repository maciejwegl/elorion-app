import { findCardsByUserId } from "../repositories/cards.repository";
import { Card } from "../types/cards.types";

export async function getCardsByUserId(userId: string): Promise<Card[]> {
  const cardsRows = await findCardsByUserId(userId);

  return cardsRows.map((card) => ({
    id: card.id,
    name: card.name,
    productType: card.productType,
    designId: card.designId,
    network: card.network,
    linkedAccountId: card.linkedAccountId,
    maskedNumber: `•••• •••• •••• ${card.lastFourDigits}`,
    lastFourDigits: card.lastFourDigits,
    expiryDate: card.expiryDate,
    status: card.status,
    creditLimit: card.creditLimit,
    availableCredit: card.availableCredit,
  }));
}
