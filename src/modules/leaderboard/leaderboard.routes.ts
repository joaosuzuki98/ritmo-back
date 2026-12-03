import express from "express"
import { requireAuth } from "../auth/index.js"
import { listLeaderboard } from "./leaderboard.controller.js"

export const leaderboardRoutes = express.Router()
leaderboardRoutes.get("/api/v1/leaderboard", requireAuth, listLeaderboard)
