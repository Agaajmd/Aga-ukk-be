import express from 'express'
import { loginUser, registerUser} from '../controllers/userController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { deleteUser } from '../controllers/userController'
import { getAllUsers } from '../controllers/userController'
import { getUserById } from '../controllers/userController'
import { updateUser } from '../controllers/userController'

const router = express.Router()

// Routes tanpa auth
router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/me', authMiddleware, )
router.delete('/:id', deleteUser)
router.get('/', getAllUsers)
router.get('/:id', getUserById);
router.put("/update", authMiddleware, updateUser);


// Contoh route dengan auth
router.get('/profile', authMiddleware, (req, res) => {
    res.json({ message: 'Ini adalah halaman profil', user: req })
})

export default router