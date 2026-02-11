import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../../utils/jwt'
import User from '../models/User' // Import User model

export interface AuthRequest extends Request {
  user?: {
    userId: string
    role: 'admin' | 'manager'
    isActive: boolean
  }
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      })
    }

    const token = authHeader.split(' ')[1]
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token format',
      })
    }

    const decoded = verifyToken(token)

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token',
      })
    }

    // Find user in database
    const user = await User.findById(decoded.userId).select('role isActive')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated',
      })
    }

    req.user = {
      userId: decoded.userId,
      role: user.role as 'admin' | 'manager',
      isActive: user.isActive,
    }

    next()
  } catch (error: any) {
    console.error('Authentication error:', error)
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
    })
  }
}

export const authorize = (...allowedRoles: ('admin' | 'manager')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      })
    }

    // Optional: Check isActive again in authorization
    if (!req.user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated',
      })
    }

    next()
  }
}
