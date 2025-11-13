import { Router } from 'express'
import {
  addFacility,
  getFacilitiesByKos,
  deleteFacility,
  updateFacility
} from '../controllers/kosFacilityController'
import { authMiddleware } from '../middlewares/authMiddleware'
import { allowRoles } from '../middlewares/roleMiddleware'

const router = Router()

// CREATE - Tambah fasilitas baru (OWNER only)
router.post('/', authMiddleware, allowRoles('OWNER'), addFacility)

// READ - Lihat semua fasilitas untuk kos tertentu (PUBLIC)
router.get('/:id', getFacilitiesByKos)

// UPDATE - Perbarui fasilitas (OWNER only)
router.put('/:id', authMiddleware, allowRoles('OWNER'), updateFacility)

// DELETE - Hapus fasilitas (OWNER only)
router.delete('/:id', authMiddleware, allowRoles('OWNER'), deleteFacility)

export default router
