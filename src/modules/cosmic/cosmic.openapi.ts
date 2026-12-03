import { z } from "zod"
import { registry } from "../shared/openapi-registry.js"
import {
	problemDetailsSchema,
	validationProblemDetailsSchema,
} from "../shared/problem-details.schemas.js"
import {
	purchaseMascotSchema,
	redeemResponseSchema,
	redeemSchema,
} from "./cosmic.schemas.js"

const problem = (description: string, schema = problemDetailsSchema) => ({
	description,
	content: { "application/problem+json": { schema } },
})
registry.registerPath({
	method: "post",
	path: "/api/v1/shop/operation-key",
	tags: ["Cosmic Dust"],
	security: [{ bearerAuth: [] }],
	responses: {
		200: {
			description: "Idempotency key",
			content: {
				"application/json": { schema: z.object({ key: z.string().uuid() }) },
			},
		},
		401: problem("Authentication required"),
	},
})
registry.registerPath({
	method: "post",
	path: "/api/v1/shop/mascots/purchase",
	tags: ["Cosmic Dust"],
	security: [{ bearerAuth: [] }],
	request: {
		headers: z.object({ "idempotency-key": z.string().uuid() }),
		body: { content: { "application/json": { schema: purchaseMascotSchema } } },
	},
	responses: {
		200: {
			description: "Mascot purchased",
			content: { "application/json": { schema: redeemResponseSchema } },
		},
		401: problem("Authentication required"),
		409: problem("Insufficient funds, already owned, or idempotency conflict"),
		422: problem("Invalid input", validationProblemDetailsSchema),
	},
})
registry.registerPath({
	method: "post",
	path: "/api/v1/redeem-codes/redeem",
	tags: ["Cosmic Dust"],
	security: [{ bearerAuth: [] }],
	request: {
		headers: z.object({ "idempotency-key": z.string().uuid() }),
		body: { content: { "application/json": { schema: redeemSchema } } },
	},
	responses: {
		200: {
			description: "Code redeemed",
			content: { "application/json": { schema: redeemResponseSchema } },
		},
		401: problem("Authentication required"),
		409: problem("Code already redeemed or idempotency conflict"),
		422: problem(
			"Invalid input or unavailable code",
			validationProblemDetailsSchema,
		),
		429: problem("Too many attempts"),
		503: problem("Redemption unavailable"),
	},
})
