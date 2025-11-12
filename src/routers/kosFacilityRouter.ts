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

router.post('/', authMiddleware, allowRoles('OWNER'), addFacility)
router.put('/:id', authMiddleware, allowRoles('OWNER'), updateFacility);
// Public access to list facilities for a kos
router.get('/:id', getFacilitiesByKos)
router.delete('/:id', authMiddleware, allowRoles('OWNER'), deleteFacility)

export default router
