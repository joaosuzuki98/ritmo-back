import { createHmac, randomBytes } from "node:crypto"
import { z } from "zod"
import { env } from "../shared/env.js"
import { AppError, problemTypeUri } from "../shared/errors.js"
import { cosmicRepository } from "./cosmic.repository.js"

export const normalizeCode = (code: string) => code.trim().toUpperCase()

export const hashCode = (code: string) => {
	if (!env.REDEEM_CODE_SECRET)
		throw new AppError({
			statusCode: 503,
			code: "REDEEM_UNAVAILABLE",
			type: problemTypeUri("redeem-unavailable"),
			detail: "Code redemption is unavailable.",
		})
	return createHmac("sha256", env.REDEEM_CODE_SECRET)
		.update(normalizeCode(code), "utf8")
		.digest("hex")
}

export const cosmicService = {
	redeem: async (userId: string, code: string, key: string) =>
		cosmicRepository.redeem(userId, hashCode(code), key),
	purchaseMascot: async (userId: string, mascot: string, key: string) =>
		cosmicRepository.purchaseMascot(userId, mascot, key),
	createCode: async (
		amount: number,
		expiresAt: Date | null,
		customCode?: string,
	) => {
		z.number().int().positive().max(2147483647).parse(amount)
		if (
			expiresAt &&
			(!Number.isFinite(expiresAt.getTime()) || expiresAt <= new Date())
		)
			throw new Error("Expiration must be a valid future date.")
		const code =
			customCode === undefined
				? randomBytes(16).toString("hex").toUpperCase()
				: normalizeCode(customCode)
		z.string()
			.regex(
				/^[A-Z0-9_-]{3,64}$/,
				"Code must contain 3 to 64 letters, numbers, underscores or hyphens.",
			)
			.parse(code)
		const created = await cosmicRepository.createCode(
			hashCode(code),
			amount,
			expiresAt,
		)
		return { ...created, code }
	},
}
