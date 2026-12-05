import { registry } from "../shared/openapi-registry.js"
import {
	problemDetailsSchema,
	validationProblemDetailsSchema,
} from "../shared/problem-details.schemas.js"
import {
	leaderboardPageSchema,
	leaderboardQuerySchema,
} from "./leaderboard.schemas.js"

registry.registerPath({
	method: "get",
	path: "/api/v1/leaderboard",
	tags: ["Leaderboard"],
	security: [{ bearerAuth: [] }],
	request: { query: leaderboardQuerySchema },
	responses: {
		200: {
			description: "Global ranking by accumulated experience",
			content: { "application/json": { schema: leaderboardPageSchema } },
		},
		401: {
			description: "Authentication required",
			content: { "application/problem+json": { schema: problemDetailsSchema } },
		},
		422: {
			description: "Invalid pagination",
			content: {
				"application/problem+json": { schema: validationProblemDetailsSchema },
			},
		},
	},
})
