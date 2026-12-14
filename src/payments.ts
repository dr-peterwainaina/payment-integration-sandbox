// Mock payment flow: idempotent charges and signed webhooks. No real money moves.
import { createHmac, timingSafeEqual } from "node:crypto";

export type Charge = { id: string; amountCents: number; currency: string };

export class MockProvider {
  private charges = new Map<string, Charge>();

  charge(idempotencyKey: string, amountCents: number, currency = "KES"): Charge {
    if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
      throw new RangeError("amount must be a positive whole number of cents");
    }
    const existing = this.charges.get(idempotencyKey);
    if (existing) {
      if (existing.amountCents !== amountCents || existing.currency !== currency) {
        throw new Error("idempotency key reused with different details");
      }
      return existing;
    }
    const charge = { id: `ch_${this.charges.size + 1}`, amountCents, currency };
    this.charges.set(idempotencyKey, charge);
    return charge;
  }
}

export const sign = (body: string, secret: string): string =>
  createHmac("sha256", secret).update(body).digest("hex");

export function verifyWebhook(body: string, signature: string, secret: string): boolean {
  const expected = Buffer.from(sign(body, secret));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
