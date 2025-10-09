import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

interface AuthRequest extends Request {
    user?: any
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized: Token missing' })
    }

    const token = authHeader.split(' ')[1]

    try {
        const secret = process.env.JWT_SECRET
        if (!secret) {
            throw new Error('JWT_SECRET not set in environment')
        }

        const decoded = jwt.verify(token, secret)
        req.user = decoded
        next()
    } catch (error) {
        return res.status(401).json({ message: 'Unauthorized: Invalid token' })
    }
}
