import { prisma } from "../shared/database.js"
import { calculateProfileDayStreak } from "./sync.profile.streak.js"

export const getPublicProfileStats = async (
	userId: string,
	timeZone = "UTC",
) => {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		select: {
			id: true,
			name: true,
			handle: true,
			mascotName: true,
			mascotType: true,
			totalPoints: true,
		},
	})
	if (!user) return null

	const [habitCount, todoCount, eventCount, taskCount, completedHabits, dates] =
		await Promise.all([
			prisma.habit.count({ where: { userId } }),
			prisma.todoTask.count({ where: { userId } }),
			prisma.event.count({
				where: { userId, conversionOrigin: { not: "schedule" } },
			}),
			prisma.event.count({ where: { userId, conversionOrigin: "schedule" } }),
			prisma.completionRecord.count({
				where: { habit: { userId }, status: "completed" },
			}),
			prisma.completionRecord.findMany({
				where: { habit: { userId }, status: "completed" },
				select: { date: true },
				distinct: ["date"],
			}),
		])
	return {
		...user,
		habitCount,
		todoCount,
		eventCount,
		taskCount,
		completedHabits,
		completionDays: dates.length,
		dayStreak: calculateProfileDayStreak(
			dates.map((item) => item.date),
			timeZone,
		),
	}
}
