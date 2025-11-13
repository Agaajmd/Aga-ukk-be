import { Router } from 'express'
import { authMiddleware } from '../middlewares/authMiddleware'
import { allowRoles } from '../middlewares/roleMiddleware'
import {
  createBooking,
  getMyBookings,
  getBookingsByOwner,
  updateBookingStatus,
  deleteBooking,
  getBookingByDate,
  generateInvoice,
  getUserBookingHistory,
  getAllBookingHistory
} from '../controllers/bookController'

const router = Router()

// SOCIETY: Ajukan sewa kos (create booking)
router.post('/', authMiddleware, allowRoles('SOCIETY'), createBooking)
router.post('/book', authMiddleware, allowRoles('SOCIETY'), createBooking) // alias

// SOCIETY: Lihat daftar pengajuan sewa sendiri
router.get('/my', authMiddleware, allowRoles('SOCIETY'), getMyBookings)

// SOCIETY: History semua booking sendiri (dengan pagination & filter)
router.get('/history/user', authMiddleware, allowRoles('SOCIETY'), getUserBookingHistory)

// SOCIETY: Generate invoice untuk booking yang sudah ACCEPT
router.get('/:id/invoice', authMiddleware, allowRoles('SOCIETY'), generateInvoice)

// OWNER: Lihat semua pengajuan sewa untuk kos yang dimiliki
router.get('/kos', authMiddleware, allowRoles('OWNER'), getBookingsByOwner)

// OWNER: Terima atau tolak pengajuan sewa (ACCEPT/REJECT)
router.patch('/:id/status', authMiddleware, allowRoles('OWNER'), updateBookingStatus)

// OWNER: History semua booking untuk kos milik owner (dengan pagination & filter)
router.get('/history/admin', authMiddleware, allowRoles('OWNER'), getAllBookingHistory)

// OWNER: Histori booking berdasarkan tanggal/bulan (legacy)
router.get('/history', authMiddleware, allowRoles('OWNER'), getBookingByDate)

// SOCIETY: Hapus booking sendiri (jika belum diproses)
router.delete('/:id', authMiddleware, allowRoles('SOCIETY'), deleteBooking)


export default router