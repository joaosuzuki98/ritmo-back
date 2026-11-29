import { randomUUID } from "node:crypto"
import type { Request, Response } from "express"
import type { AuthenticatedRequest } from "../auth/index.js"
import {
	idempotencyHeaderSchema,
	purchaseMascotSchema,
	redeemSchema,
} from "./cosmic.schemas.js"
import { cosmicService } from "./cosmic.service.js"

export const createOperationKey = async (
	_request: Request,
	response: Response,
) => {
	response.set("Cache-Control", "no-store").json({ key: randomUUID() })
}

export const redeem = async (request: Request, response: Response) => {
	const { code } = redeemSchema.parse(request.body)
	const headers = idempotencyHeaderSchema.parse(request.headers)
	const result = await cosmicService.redeem(
		(request as AuthenticatedRequest).auth.userId,
		code,
		headers["idempotency-key"],
	)
	response.json(result)
}

export const purchaseMascot = async (request: Request, response: Response) => {
	const { mascot } = purchaseMascotSchema.parse(request.body)
	const headers = idempotencyHeaderSchema.parse(request.headers)
	response.json(
		await cosmicService.purchaseMascot(
			(request as AuthenticatedRequest).auth.userId,
			mascot,
			headers["idempotency-key"],
		),
	)
}
