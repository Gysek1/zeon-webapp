import "server-only";
export const bank = () => ({ bank: process.env.ZEON_BANK_NAME || "", name: process.env.ZEON_BANK_ACCOUNT_NAME || "ZEON Healthcare Apparels", number: process.env.ZEON_BANK_ACCOUNT_NUMBER || "" });
