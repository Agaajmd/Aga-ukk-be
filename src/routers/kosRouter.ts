import express from 'express'
import multer from 'multer'
import {
  createKos,
  getAllKos,
  getKosById,
  updateKos,
  deleteKos,
  getKosByGender
} from '../controllers/kosController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { allowRoles } from '../middlewares/roleMiddleware'

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/images/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + '-' + file.originalname)
  }
})
const upload = multer({ storage })

const router = express.Router()

// Public GET endpoints (no auth required)
router.get('/', getAllKos)
router.get('/filter', getKosByGender)
router.get('/:id', getKosById)

// Private (OWNER only)
router.post('/', authMiddleware, allowRoles('OWNER'), upload.array('images'), createKos)
router.put('/:id', authMiddleware, allowRoles('OWNER'), updateKos)
router.delete('/:id', authMiddleware, allowRoles('OWNER'), deleteKos)

export default router
