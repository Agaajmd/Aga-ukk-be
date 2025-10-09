import { Router } from 'express'
import { authMiddleware } from '../middlewares/authMiddleware'
import { allowRoles } from '../middlewares/roleMiddleware'
import {
  createBooking,
  getMyBookings,
  getBookingsByOwner,
  updateBookingStatus,
  deleteBooking,
  getBookingByDate
} from '../controllers/bookController'

const router = Router()

router.post('/', authMiddleware, allowRoles('SOCIETY'), createBooking)
router.post('/book', authMiddleware, allowRoles('SOCIETY'), createBooking)
router.get('/my', authMiddleware, allowRoles('SOCIETY'), getMyBookings)
router.get('/kos', authMiddleware, allowRoles('OWNER'), getBookingsByOwner)
router.patch('/:id/status', authMiddleware, allowRoles('OWNER'), updateBookingStatus)
router.delete('/:id', authMiddleware, allowRoles('SOCIETY'), deleteBooking);
router.get('/history', authMiddleware, allowRoles('OWNER'), getBookingByDate)


export default router