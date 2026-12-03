import { leaderboardRepository } from "./leaderboard.repository.js"

export const leaderboardService = {
	list: (userId: string, page: number, pageSize: number) =>
		leaderboardRepository.list(userId, page, pageSize),
}
