/**
 * Crypto Lifer 21/200 SMMA rules used by Equilibrium:
 * - 200 = trend filter. Lost 200 → no longs.
 * - 21 = pullback / signal line.
 * - Bull flags and other long continuations need 21 above 200 and price still above 200.
 * - Price below 21 but above 200 is a pullback, not a bull flag.
 * - Price below both 21 and 200 is not a long (not a bull flag).
 */

export type CryptoLiferLane =
  | "long_trend"
  | "long_pullback"
  | "short_trend"
  | "short_bounce"
  | "chop";

export type CryptoLiferContext = {
  lane: CryptoLiferLane;
  stackBullish: boolean;
  stackBearish: boolean;
  priceAbove21: boolean;
  priceAbove200: boolean;
  longAllowed: boolean;
  shortAllowed: boolean;
  isBullFlagContext: boolean;
  reason: string;
};

export function classifyCryptoLiferLane(
  price: number,
  smma21: number,
  smma200: number,
): CryptoLiferLane {
  if (![price, smma21, smma200].every(Number.isFinite)) return "chop";
  const stackBull = smma21 > smma200;
  const stackBear = smma21 < smma200;
  const above21 = price > smma21;
  const above200 = price > smma200;
  if (stackBull && above200 && above21) return "long_trend";
  if (stackBull && above200 && !above21) return "long_pullback";
  if (stackBear && !above200 && !above21) return "short_trend";
  if (stackBear && !above200 && above21) return "short_bounce";
  return "chop";
}

export function describeCryptoLiferContext(
  price: number,
  smma21: number,
  smma200: number,
): CryptoLiferContext {
  const lane = classifyCryptoLiferLane(price, smma21, smma200);
  const stackBullish = smma21 > smma200;
  const stackBearish = smma21 < smma200;
  const priceAbove21 = price > smma21;
  const priceAbove200 = price > smma200;
  const longAllowed = lane === "long_trend";
  const shortAllowed = lane === "short_trend";
  const isBullFlagContext = lane === "long_trend";
  const reason =
    lane === "long_trend"
      ? "21 above 200 and price above both — Crypto Lifer long / bull-flag context."
      : lane === "long_pullback"
        ? "21 still above 200 and price has not lost the 200 — pullback to the 21, not a bull flag. Wait for a reclaim of the 21."
        : lane === "short_trend"
          ? "21 below 200 and price below both — Crypto Lifer short context. Not a bull flag."
          : lane === "short_bounce"
            ? "21 below 200; price is below the 200 but back above the 21 — bounce in a downtrend, not a bull flag."
            : "21/200 stack and price are mixed — no Crypto Lifer bull-flag long.";
  return {
    lane,
    stackBullish,
    stackBearish,
    priceAbove21,
    priceAbove200,
    longAllowed,
    shortAllowed,
    isBullFlagContext,
    reason,
  };
}

export function cryptoLiferAllowsPattern(
  structuralBias: "bullish" | "bearish" | "neutral",
  ctx: CryptoLiferContext,
): boolean {
  if (structuralBias === "bullish") return ctx.longAllowed;
  if (structuralBias === "bearish") return ctx.shortAllowed;
  return false;
}
