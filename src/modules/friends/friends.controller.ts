import type { Request, Response } from "express"
import type { AuthenticatedRequest } from "../auth/index.js"
import {
	friendDecisionSchema,
	friendIdSchema,
	friendRequestSchema,
	friendsPaginationSchema,
	publicProfileParamsSchema,
	publicProfileQuerySchema,
} from "./friends.schemas.js"
import { friendsService } from "./friends.service.js"

export const getPublicProfile = async (
	request: Request,
	response: Response,
) => {
	const { id } = publicProfileParamsSchema.parse(request.params)
	const { timeZone } = publicProfileQuerySchema.parse(request.query)
	response.json(await friendsService.getProfile(id, timeZone))
}

export const listProfileFriends = async (
	request: Request,
	response: Response,
) => {
	const { id } = publicProfileParamsSchema.parse(request.params)
	const { page, pageSize } = friendsPaginationSchema.parse(request.query)
	response.json(await friendsService.listFriends(id, page, pageSize))
}

export const sendInvitation = async (request: Request, response: Response) => {
	const { handle } = friendRequestSchema.parse(request.body)
	await friendsService.send(
		(request as AuthenticatedRequest).auth.userId,
		handle,
	)
	response.status(201).end()
}
export const decideInvitation = async (
	request: Request,
	response: Response,
) => {
	const { id } = friendIdSchema.parse(request.params)
	const { decision } = friendDecisionSchema.parse(request.body)
	await friendsService.decide(
		(request as AuthenticatedRequest).auth.userId,
		id,
		decision,
	)
	response.status(204).end()
}
export const listFriends = async (request: Request, response: Response) => {
	const { page, pageSize } = friendsPaginationSchema.parse(request.query)
	response.json(
		await friendsService.listFriends(
			(request as AuthenticatedRequest).auth.userId,
			page,
			pageSize,
		),
	)
}
export const listInvitations = async (request: Request, response: Response) => {
	const { page, pageSize } = friendsPaginationSchema.parse(request.query)
	response.json(
		await friendsService.listInvitations(
			(request as AuthenticatedRequest).auth.userId,
			page,
			pageSize,
		),
	)
}
