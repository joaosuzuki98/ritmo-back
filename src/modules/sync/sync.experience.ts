import type { Prisma } from "@prisma/client"

const EXPERIENCE_PER_COMPLETION = 10

// The caller holds the user's sync-state lock and runs inside its transaction.
const refreshExperienceAward = async (
	client: Prisma.TransactionClient,
	userId: string,
	habitId: string,
	date: bigint,
	timestamp: bigint,
) => {
	const where = { habitId_date: { habitId, date } }
	const [award, latest] = await Promise.all([
		client.experienceAward.findUnique({ where }),
		client.completionRecord.findFirst({
			where: { habitId, date, habit: { userId } },
			orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
			select: { status: true },
		}),
	])
	const active = latest?.status === "completed"
	const previous = award?.active ?? false
	await client.experienceAward.upsert({
		where,
		create: { userId, habitId, date, active },
		update: { active },
	})
	if (active === previous) return

	await client.user.update({
		where: { id: userId },
		data: {
			totalPoints: {
				increment: active
					? EXPERIENCE_PER_COMPLETION
					: -EXPERIENCE_PER_COMPLETION,
			},
			updatedAt: timestamp,
		},
	})
	await client.syncChange.create({
		data: {
			userId,
			tableName: "users",
			recordId: userId,
			operation: "updated",
			changedAt: timestamp,
		},
	})
}

export { refreshExperienceAward }
