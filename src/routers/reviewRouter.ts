import { Router } from 'express'
import { authMiddleware } from '../middlewares/authMiddleware'
import { allowRoles } from '../middlewares/roleMiddleware'
import { createReview, getReviewsByKos, replyToReview } from '../controllers/reviewController'
// import { getReviewById } from '../controllers/reviewController';

const router = Router()

router.post('/', authMiddleware, allowRoles('SOCIETY'), createReview)
router.get('/kos/:id', getReviewsByKos)
router.put('/:id/reply', authMiddleware, allowRoles('OWNER'), replyToReview);

export default router
