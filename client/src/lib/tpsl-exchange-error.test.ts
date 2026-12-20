import { describe, expect, it } from "vitest";
import {
  formatTpslExchangeError,
  isMissingUserOrApiWalletError,
  TRADING_KEY_MISSING_COPY,
} from "./tpsl-exchange-error";

describe("TP/SL exchange errors", () => {
  it("maps Hyperliquid missing API wallet to a session re-approve message", () => {
    const raw =
      "User or API Wallet 0x8245805af6028754fe0778981cbc5823fca08186 does not exist.";
    expect(isMissingUserOrApiWalletError(raw)).toBe(true);
    expect(formatTpslExchangeError(raw)).toBe(TRADING_KEY_MISSING_COPY);
    expect(formatTpslExchangeError(raw)).not.toMatch(/0x0245/i);
    expect(isMissingUserOrApiWalletError(TRADING_KEY_MISSING_COPY)).toBe(true);
  });

  it("leaves unrelated exchange errors intact", () => {
    const raw = "Order could not be modified: post only reject.";
    expect(isMissingUserOrApiWalletError(raw)).toBe(false);
    expect(formatTpslExchangeError(raw)).toBe(raw);
  });
});
