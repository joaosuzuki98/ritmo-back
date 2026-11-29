import { z } from "zod"
import { registry } from "../shared/openapi-registry.js"

export const leaderboardQuerySchema = registry.register(
	"LeaderboardQuery",
	z.object({
		page: z.coerce.number().int().min(1).default(1),
		pageSize: z.coerce.number().int().min(1).max(100).default(20),
	}),
)

export const leaderboardEntrySchema = registry.register(
	"LeaderboardEntry",
	z.object({
		id: z.string(),
		name: z.string(),
		handle: z.string(),
		mascotType: z.string().nullable(),
		totalPoints: z.number(),
		position: z.number().int().positive(),
	}),
)

export const leaderboardPageSchema = registry.register(
	"LeaderboardPage",
	z.object({
		data: z.array(leaderboardEntrySchema),
		page: z.number().int(),
		pageSize: z.number().int(),
		totalItems: z.number().int(),
		totalPages: z.number().int(),
		currentUser: leaderboardEntrySchema,
	}),
)
