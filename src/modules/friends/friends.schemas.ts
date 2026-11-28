import { z } from "zod"
import { registry } from "../shared/openapi-registry.js"

export const friendRequestSchema = registry.register(
	"FriendRequestInput",
	z.object({
		handle: z
			.string()
			.trim()
			.toLowerCase()
			.regex(/^[a-z0-9_.]{3,30}$/),
	}),
)
export const friendDecisionSchema = registry.register(
	"FriendDecision",
	z.object({
		decision: z.enum(["accept", "reject"]),
	}),
)
export const friendIdSchema = z.object({ id: z.string().uuid() })
export const publicProfileParamsSchema = registry.register(
	"PublicProfileParams",
	z.object({ id: z.string().min(1).max(255) }),
)
export const publicProfileQuerySchema = registry.register(
	"PublicProfileQuery",
	z.object({
		timeZone: z
			.string()
			.max(100)
			.default("UTC")
			.refine((value) => {
				try {
					new Intl.DateTimeFormat("en", { timeZone: value })
					return true
				} catch {
					return false
				}
			}, "Invalid time zone"),
	}),
)
export const publicProfileSchema = registry.register(
	"PublicProfile",
	z.object({
		id: z.string(),
		name: z.string(),
		handle: z.string(),
		mascotName: z.string().nullable(),
		mascotType: z.string().nullable(),
		totalPoints: z.number(),
		habitCount: z.number().int().nonnegative(),
		todoCount: z.number().int().nonnegative(),
		eventCount: z.number().int().nonnegative(),
		taskCount: z.number().int().nonnegative(),
		completedHabits: z.number().int().nonnegative(),
		completionDays: z.number().int().nonnegative(),
		dayStreak: z.number().int().nonnegative(),
		friendCount: z.number().int().nonnegative(),
	}),
)
export const friendsPaginationSchema = registry.register(
	"FriendsPagination",
	z.object({
		page: z.coerce.number().int().min(1).default(1),
		pageSize: z.coerce.number().int().min(1).max(100).default(20),
	}),
)
export const friendItemSchema = registry.register(
	"FriendItem",
	z.object({
		id: z.string(),
		name: z.string(),
		handle: z.string(),
		mascotType: z.string().nullable(),
	}),
)
export const invitationItemSchema = registry.register(
	"FriendInvitation",
	z.object({
		id: z.string().uuid(),
		sender: friendItemSchema,
	}),
)
export const friendPageSchema = registry.register(
	"FriendsPage",
	z.object({
		data: z.array(friendItemSchema),
		page: z.number(),
		pageSize: z.number(),
		totalItems: z.number(),
		totalPages: z.number(),
	}),
)
export const invitationPageSchema = registry.register(
	"FriendInvitationsPage",
	friendPageSchema.omit({ data: true }).extend({
		data: z.array(invitationItemSchema),
	}),
)
