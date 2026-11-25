import { describe, expect, it } from "vitest";

import { CALLER_MONTHLY_PRICE_USD } from "@/lib/pricing";

describe("public cold-calling price", () => {
  it("starts at $1,299 per month for one caller", () => {
    expect(CALLER_MONTHLY_PRICE_USD).toBe(1299);
  });
});
