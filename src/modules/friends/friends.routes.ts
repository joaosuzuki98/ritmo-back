import express from "express"
import { requireAuth } from "../auth/index.js"
import {
	decideInvitation,
	getPublicProfile,
	listFriends,
	listInvitations,
	listProfileFriends,
	sendInvitation,
} from "./friends.controller.js"

export const friendsRoutes = express.Router()
friendsRoutes.get("/api/v1/friends/profiles/:id", requireAuth, getPublicProfile)
friendsRoutes.get(
	"/api/v1/friends/profiles/:id/friends",
	requireAuth,
	listProfileFriends,
)
friendsRoutes.get("/api/v1/friends", requireAuth, listFriends)
friendsRoutes.get("/api/v1/friend-invitations", requireAuth, listInvitations)
friendsRoutes.post("/api/v1/friend-invitations", requireAuth, sendInvitation)
friendsRoutes.patch(
	"/api/v1/friend-invitations/:id",
	requireAuth,
	decideInvitation,
)
