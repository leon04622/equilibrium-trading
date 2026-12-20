import { describe, expect, it } from "vitest";
import {
  overlayHeadline,
  overlayStatusPresentation,
  selectBestSignal,
  type OverlayPatternSignal,
} from "./pattern-signal-rank";

function sig(partial: Partial<OverlayPatternSignal>): OverlayPatternSignal {
  return {
    coin: "BTC",
    timeframe: "3m",
    bias: "bullish",
    patternName: "Falling Wedge (Bullish)",
    patternStatus: "developed",
    tradeable: false,
    counterTrend: true,
    detectedAt: "2026-12-20T10:00:00.000Z",
    ...partial,
  };
}

describe("overlay ranking vs Crypto Lifer", () => {
  it("does not feature a 3m falling wedge below both 21 and 200 as a bullish developed long", () => {
    const picked = selectBestSignal(
      [
        sig({
          timeframe: "3m",
          patternName: "Falling Wedge (Bullish) (Counter-Trend)",
          tradeable: false,
          counterTrend: true,
        }),
      ],
      "BTC",
      "3m",
    );
    expect(picked).toBeNull();
  });

  it("shows a 30m pullback wedge as context, not as a bull flag headline", () => {
    const picked = selectBestSignal(
      [
        sig({
          timeframe: "30m",
          counterTrend: false,
          tradeable: false,
          patternName: "Falling Wedge (Bullish)",
        }),
      ],
      "BTC",
      "30m",
    );
    expect(picked?.patternName).toBe("Falling Wedge (Bullish)");
    expect(overlayHeadline(picked!)).toBe("Pullback — not a bull flag");
    expect(picked?.patternName.toLowerCase()).not.toContain("bull flag");
  });

  it("never stacks a second overlay pattern on the same timeframe", () => {
    const picked = selectBestSignal(
      [
        sig({
          timeframe: "1h",
          patternName: "Falling Wedge (Bullish)",
          patternStatus: "developed",
          tradeable: true,
          counterTrend: false,
        }),
        sig({
          timeframe: "1h",
          patternName: "Bear Flag (Counter-Trend)",
          patternStatus: "forming",
          bias: "bearish",
          tradeable: false,
          counterTrend: true,
        }),
        sig({
          timeframe: "15m",
          patternName: "Bull Flag",
          tradeable: true,
          counterTrend: false,
        }),
      ],
      "BTC",
      "1h",
    );
    expect(picked?.patternName).toBe("Falling Wedge (Bullish)");
    expect(picked?.timeframe).toBe("1h");
    expect(picked?.patternName.toLowerCase()).not.toContain("bear flag");
  });

  it("still prefers a tradeable bull flag over an ineligible wedge", () => {
    const picked = selectBestSignal(
      [
        sig({
          timeframe: "15m",
          patternName: "Falling Wedge (Bullish)",
          tradeable: false,
          counterTrend: false,
        }),
        sig({
          timeframe: "15m",
          patternName: "Bull Flag",
          tradeable: true,
          counterTrend: false,
        }),
      ],
      "BTC",
      "15m",
    );
    expect(picked?.patternName).toBe("Bull Flag");
    expect(overlayHeadline(picked!)).toBe("Bullish Pattern");
  });

  it("labels forming overlay as awaiting close, not a second pattern", () => {
    expect(overlayStatusPresentation("forming", true).label).toBe("Awaiting close");
    expect(overlayStatusPresentation("breakout_watch", true).label).toBe("Awaiting close");
    expect(overlayStatusPresentation("developed", true).label).toBe("Developed");
  });
});
