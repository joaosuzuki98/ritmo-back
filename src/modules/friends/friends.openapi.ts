import { z } from "zod"
import { registry } from "../shared/openapi-registry.js"
import {
	problemDetailsSchema,
	validationProblemDetailsSchema,
} from "../shared/problem-details.schemas.js"
import {
	friendDecisionSchema,
	friendPageSchema,
	friendRequestSchema,
	friendsPaginationSchema,
	invitationPageSchema,
	publicProfileParamsSchema,
	publicProfileQuerySchema,
	publicProfileSchema,
} from "./friends.schemas.js"

const problem = (description: string, schema = problemDetailsSchema) => ({
	description,
	content: { "application/problem+json": { schema } },
})
const common = {
	401: problem("Authentication required"),
	422: problem("Invalid input", validationProblemDetailsSchema),
	500: problem("Unexpected error"),
}
registry.registerPath({
	method: "get",
	path: "/api/v1/friends/profiles/{id}",
	tags: ["Friends"],
	security: [{ bearerAuth: [] }],
	request: {
		params: publicProfileParamsSchema,
		query: publicProfileQuerySchema,
	},
	responses: {
		200: {
			description: "Public profile summary",
			content: { "application/json": { schema: publicProfileSchema } },
		},
		404: problem("User not found"),
		...common,
	},
})
registry.registerPath({
	method: "get",
	path: "/api/v1/friends/profiles/{id}/friends",
	tags: ["Friends"],
	security: [{ bearerAuth: [] }],
	request: {
		params: publicProfileParamsSchema,
		query: friendsPaginationSchema,
	},
	responses: {
		200: {
			description: "Accepted friends of the profile",
			content: { "application/json": { schema: friendPageSchema } },
		},
		...common,
	},
})
registry.registerPath({
	method: "get",
	path: "/api/v1/friends",
	tags: ["Friends"],
	security: [{ bearerAuth: [] }],
	request: { query: friendsPaginationSchema },
	responses: {
		200: {
			description: "Accepted friends",
			content: { "application/json": { schema: friendPageSchema } },
		},
		...common,
	},
})
registry.registerPath({
	method: "get",
	path: "/api/v1/friend-invitations",
	tags: ["Friends"],
	security: [{ bearerAuth: [] }],
	request: { query: friendsPaginationSchema },
	responses: {
		200: {
			description: "Received pending invitations",
			content: { "application/json": { schema: invitationPageSchema } },
		},
		...common,
	},
})
registry.registerPath({
	method: "post",
	path: "/api/v1/friend-invitations",
	tags: ["Friends"],
	security: [{ bearerAuth: [] }],
	request: {
		body: { content: { "application/json": { schema: friendRequestSchema } } },
	},
	responses: {
		201: { description: "Invitation sent" },
		404: problem("User not found"),
		409: problem("Friendship or invitation already exists"),
		...common,
	},
})
registry.registerPath({
	method: "patch",
	path: "/api/v1/friend-invitations/{id}",
	tags: ["Friends"],
	security: [{ bearerAuth: [] }],
	request: {
		params: z.object({ id: z.string().uuid() }),
		body: { content: { "application/json": { schema: friendDecisionSchema } } },
	},
	responses: {
		204: { description: "Invitation answered" },
		404: problem("Invitation not found"),
		...common,
	},
})
