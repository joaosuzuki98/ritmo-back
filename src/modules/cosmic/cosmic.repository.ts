import { prisma } from "../shared/database.js"
import { AppError, problemTypeUri } from "../shared/errors.js"
import { lockCosmicSync, publishCosmicBalance } from "../sync/index.js"

const error = (statusCode: number, code: string, detail: string) =>
	new AppError({
		statusCode,
		code,
		detail,
		type: problemTypeUri(code.toLowerCase().replaceAll("_", "-")),
	})

const redeem = async (userId: string, codeHash: string, key: string) =>
	prisma.$transaction(async (tx) => {
		const previousTimestamp = await lockCosmicSync(tx, userId)
		await tx.cosmicWallet.upsert({
			where: { userId },
			create: { userId },
			update: {},
		})
		await tx.$queryRaw`SELECT "user_id" FROM "cosmic_wallets" WHERE "user_id" = ${userId} FOR UPDATE`
		const existing = await tx.cosmicTransaction.findUnique({
			where: { userId_idempotencyKey: { userId, idempotencyKey: key } },
		})
		if (existing) {
			if (existing.kind !== "redeem" || existing.requestHash !== codeHash)
				throw error(
					409,
					"IDEMPOTENCY_CONFLICT",
					"The idempotency key was already used for another request.",
				)
			return {
				transactionId: existing.id,
				amount: existing.amount,
				balance: existing.balanceAfter,
			}
		}
		const rows = await tx.$queryRaw<
			{
				id: string
				amount: number
				active: boolean
				max_uses: number
				used_count: number
				expires_at: Date | null
			}[]
		>`
			SELECT "id", "amount", "active", "max_uses", "used_count", "expires_at"
			FROM "redeem_codes" WHERE "code_hash" = ${codeHash} FOR UPDATE
		`
		const code = rows[0]
		if (
			!code?.active ||
			code.used_count >= code.max_uses ||
			(code.expires_at && code.expires_at <= new Date())
		)
			throw error(
				422,
				"INVALID_REDEEM_CODE",
				"This code is invalid or unavailable.",
			)
		const previous = await tx.codeRedemption.findUnique({
			where: { codeId_userId: { codeId: code.id, userId } },
		})
		if (previous)
			throw error(
				409,
				"CODE_ALREADY_REDEEMED",
				"This code has already been redeemed.",
			)
		await tx.redeemCode.update({
			where: { id: code.id },
			data: { usedCount: { increment: 1 } },
		})
		const wallet = await tx.cosmicWallet.update({
			where: { userId },
			data: { balance: { increment: code.amount } },
		})
		const transaction = await tx.cosmicTransaction.create({
			data: {
				userId,
				amount: code.amount,
				kind: "redeem",
				idempotencyKey: key,
				requestHash: codeHash,
				balanceAfter: wallet.balance,
			},
		})
		await tx.codeRedemption.create({
			data: { userId, codeId: code.id, transactionId: transaction.id },
		})
		await publishCosmicBalance(tx, userId, wallet.balance, previousTimestamp)
		return {
			transactionId: transaction.id,
			amount: code.amount,
			balance: wallet.balance,
		}
	})

const createCode = async (
	codeHash: string,
	amount: number,
	expiresAt: Date | null,
) =>
	prisma.redeemCode.create({
		data: { codeHash, amount, expiresAt, maxUses: 100 },
		select: { id: true, amount: true, maxUses: true, expiresAt: true },
	})

const purchaseMascot = async (userId: string, mascot: string, key: string) =>
	prisma.$transaction(async (tx) => {
		if (!["mars", "venus", "sun"].includes(mascot))
			throw error(422, "INVALID_MASCOT", "Invalid mascot.")
		const previousTimestamp = await lockCosmicSync(tx, userId)
		await tx.cosmicWallet.upsert({
			where: { userId },
			create: { userId },
			update: {},
		})
		await tx.$queryRaw`SELECT "user_id" FROM "cosmic_wallets" WHERE "user_id" = ${userId} FOR UPDATE`
		const existing = await tx.cosmicTransaction.findUnique({
			where: { userId_idempotencyKey: { userId, idempotencyKey: key } },
		})
		if (existing) {
			if (
				existing.kind !== "mascot_purchase" ||
				existing.requestHash !== mascot
			)
				throw error(
					409,
					"IDEMPOTENCY_CONFLICT",
					"The idempotency key was already used for another request.",
				)
			return {
				transactionId: existing.id,
				amount: existing.amount,
				balance: existing.balanceAfter,
			}
		}
		const owned = await tx.ownedMascot.findUnique({
			where: { userId_mascot: { userId, mascot } },
		})
		if (owned)
			throw error(409, "MASCOT_ALREADY_OWNED", "Mascot is already owned.")
		const price = 1500
		const debited = await tx.cosmicWallet.updateMany({
			where: { userId, balance: { gte: price } },
			data: { balance: { decrement: price } },
		})
		if (!debited.count)
			throw error(409, "INSUFFICIENT_DUST", "Insufficient cosmic dust.")
		const wallet = await tx.cosmicWallet.findUniqueOrThrow({
			where: { userId },
		})
		const transaction = await tx.cosmicTransaction.create({
			data: {
				userId,
				amount: -price,
				kind: "mascot_purchase",
				idempotencyKey: key,
				requestHash: mascot,
				balanceAfter: wallet.balance,
			},
		})
		await tx.ownedMascot.create({ data: { userId, mascot } })
		const ownedMascots = await tx.ownedMascot.findMany({
			where: { userId },
			orderBy: { mascot: "asc" },
			select: { mascot: true },
		})
		await publishCosmicBalance(
			tx,
			userId,
			wallet.balance,
			previousTimestamp,
			JSON.stringify(ownedMascots.map((item) => item.mascot)),
		)
		return {
			transactionId: transaction.id,
			amount: transaction.amount,
			balance: wallet.balance,
		}
	})

export const cosmicRepository = { redeem, createCode, purchaseMascot }
