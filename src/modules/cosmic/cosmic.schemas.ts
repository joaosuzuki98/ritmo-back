import { z } from "zod"
import { registry } from "../shared/openapi-registry.js"

export const redeemSchema = registry.register(
	"RedeemCosmicCode",
	z.object({ code: z.string().trim().min(1).max(128) }).strict(),
)
export const idempotencyHeaderSchema = z.object({
	"idempotency-key": z.string().uuid(),
})
export const redeemResponseSchema = registry.register(
	"RedeemCosmicCodeResponse",
	z.object({
		transactionId: z.string().uuid(),
		amount: z.number().int(),
		balance: z.number().int(),
	}),
)
export const purchaseMascotSchema = registry.register(
	"PurchaseMascot",
	z.object({ mascot: z.enum(["mars", "venus", "sun"]) }).strict(),
)
