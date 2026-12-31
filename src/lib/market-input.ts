import { z } from "zod";

const asset = z.object({
  symbol: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(250),
  notes: z.string().trim().max(5000).nullish(),
});

export const watchInput = asset.extend({
  type: z.enum(["STOCK", "CRYPTO", "INDEX", "FOREX", "COMMODITY"]).default("STOCK"),
  targetPrice: z.string().trim().max(100).nullish(),
});

export const holdingInput = asset.extend({
  type: z.enum(["STOCK", "CRYPTO"]).default("STOCK"),
  quantity: z.number().finite(),
  buyPrice: z.number().finite(),
  currentPrice: z.number().finite(),
});
