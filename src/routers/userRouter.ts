import express from 'express'
import { loginUser, registerUser, getUserData } from '../controllers/userController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { deleteUser } from '../controllers/userController'
import { getAllUsers } from '../controllers/userController'
import { getUserById } from '../controllers/userController'
import { updateUser } from '../controllers/userController'

const router = express.Router()

// Public routes (tanpa auth)
router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/', getAllUsers)
router.get('/:id', getUserById)

// Protected routes (perlu auth)
// SOCIETY & OWNER: Update profil sendiri
router.put('/update', authMiddleware, updateUser)

// SOCIETY & OWNER: Lihat profil sendiri dari token
router.get('/me', authMiddleware, getUserData)

// Admin routes (untuk manajemen user - bisa ditambah role check)
router.delete('/:id', deleteUser)

export default router