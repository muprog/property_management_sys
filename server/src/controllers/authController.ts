import { Request, Response } from 'express'
import User from '../models/User'
import { hashPassword, comparePassword } from '../../utils/password'
import { generateToken } from '../../utils/jwt'

export const register = async (req: Request, res: Response) => {
  try {
    const { name, username, password, role, phone } = req.body

    // Validate input
    if (!name || !username || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      })
    }

    // Check if role is valid
    if (!['admin', 'manager'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      })
    }

    // Check if user already exists
    const existingUser = await User.findOne({ username })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Username already exists',
      })
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create new user
    const user = await User.create({
      name,
      username: username.toLowerCase(),
      password: hashedPassword,
      role,
      phone,
    })

    // Generate token
    const token = generateToken(user._id.toString(), user.role)

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        role: user.role,
        phone: user.phone,
      },
    })
  } catch (error: any) {
    console.error('Registration error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
    })
  }
}

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required',
      })
    }

    // Find user
    const user = await User.findOne({ username: username.toLowerCase() })
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated',
      })
    }

    // Check password
    const isPasswordValid = await comparePassword(password, user.password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      })
    }

    // Generate token
    const token = generateToken(user._id.toString(), user.role)

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        role: user.role,
        phone: user.phone,
      },
    })
  } catch (error: any) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
    })
  }
}

export const getProfile = async (req: Request, res: Response) => {
  try {
    const authReq = req as any
    const user = await User.findById(authReq.user.userId).select('-password')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      })
    }

    res.status(200).json({
      success: true,
      user,
    })
  } catch (error: any) {
    console.error('Get profile error:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
    })
  }
}
