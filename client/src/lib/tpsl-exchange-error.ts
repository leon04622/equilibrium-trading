export const TRADING_KEY_MISSING_COPY =
  "Trading key is not registered on Hyperliquid. Approve the trading session again, then drag the stop.";

export function isMissingUserOrApiWalletError(message: string): boolean {
  const msg = message.toLowerCase();
  if (msg.includes("trading key is not registered")) return true;
  return msg.includes("does not exist") && (msg.includes("user or api wallet") || msg.includes("api wallet"));
}

export function formatTpslExchangeError(raw: string): string {
  if (isMissingUserOrApiWalletError(raw)) return TRADING_KEY_MISSING_COPY;
  return raw;
}
