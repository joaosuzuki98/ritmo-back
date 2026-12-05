import type { Request, Response } from "express"
import type { AuthenticatedRequest } from "../auth/index.js"
import { leaderboardQuerySchema } from "./leaderboard.schemas.js"
import { leaderboardService } from "./leaderboard.service.js"

export const listLeaderboard = async (request: Request, response: Response) => {
	const { page, pageSize } = leaderboardQuerySchema.parse(request.query)
	response.json(
		await leaderboardService.list(
			(request as AuthenticatedRequest).auth.userId,
			page,
			pageSize,
		),
	)
}
