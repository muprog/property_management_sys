// import jwt from 'jsonwebtoken'

// const JWT_SECRET =
//   process.env.JWT_SECRET || 'your-secret-key-change-in-production'
// const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

// export interface DecodedToken {
//   userId: string
//   role: 'admin' | 'manager'
//   iat: number
//   exp: number
// }

// export const generateToken = (
//   userId: string,
//   role: 'admin' | 'manager'
// ): string => {
//   return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
// }

// export const verifyToken = (token: string): DecodedToken | null => {
//   try {
//     return jwt.verify(token, JWT_SECRET) as DecodedToken
//   } catch (error) {
//     return null
//   }
// }

import jwt, { SignOptions } from 'jsonwebtoken'

// Ensure JWT_SECRET is always a string
const JWT_SECRET: string = String(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
)

export interface DecodedToken {
  userId: string
  role: 'admin' | 'manager' | 'tenant'
  iat: number
  exp: number
}

export const generateToken = (
  userId: string,
  role: 'admin' | 'manager' | 'tenant'
): string => {
  const payload = { userId, role }

  // Use number for expiresIn (7 days in seconds)
  const options: SignOptions = { expiresIn: 7 * 24 * 60 * 60 } // 7 days in seconds

  return jwt.sign(payload, JWT_SECRET, options)
}

export const verifyToken = (token: string): DecodedToken | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as DecodedToken
  } catch (error) {
    console.error('JWT verification error:', error)
    return null
  }
}
