import express from "express"
import rateLimit from "express-rate-limit"
import { requireAuth } from "../auth/index.js"
import { AppError, problemTypeUri } from "../shared/errors.js"
import {
	createOperationKey,
	purchaseMascot,
	redeem,
} from "./cosmic.controller.js"

const limiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	limit: 10,
	standardHeaders: true,
	legacyHeaders: false,
	handler: (_request, _response, next) =>
		next(
			new AppError({
				statusCode: 429,
				type: problemTypeUri("rate-limit-exceeded"),
				detail: "Too many requests.",
				code: "RATE_LIMIT_EXCEEDED",
			}),
		),
})
export const cosmicRoutes = express.Router()
cosmicRoutes.post("/api/v1/shop/operation-key", requireAuth, createOperationKey)
cosmicRoutes.post("/api/v1/redeem-codes/redeem", requireAuth, limiter, redeem)
cosmicRoutes.post("/api/v1/shop/mascots/purchase", requireAuth, purchaseMascot)
