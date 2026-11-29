import express from "express"
import { aiRoutes } from "./modules/ai/index.js"
import { authRoutes } from "./modules/auth/index.js"
import { cosmicRoutes } from "./modules/cosmic/index.js"
import { friendsRoutes } from "./modules/friends/index.js"
import { healthRoutes } from "./modules/health/index.js"
import { leaderboardRoutes } from "./modules/leaderboard/index.js"
import { errorHandler, notFoundHandler } from "./modules/shared/errorHandler.js"
import { httpLogger } from "./modules/shared/logger.js"
import { openapiRoutes } from "./modules/shared/openapi.js"
import { syncRoutes } from "./modules/sync/index.js"

const app = express()

app.use(httpLogger)
app.use(express.json({ limit: "5mb" }))
app.use(openapiRoutes)
app.use(authRoutes)
app.use(cosmicRoutes)
app.use(friendsRoutes)
app.use(aiRoutes)
app.use(healthRoutes)
app.use(leaderboardRoutes)
app.use(syncRoutes)
app.use(notFoundHandler)
app.use(errorHandler)

export { app }
