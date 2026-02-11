import express from 'express'
import { register, login, getProfile } from '../controllers/authController'

const router = express.Router()

// Public routes
router.post('/register', register)
router.post('/login', login)

export default router
