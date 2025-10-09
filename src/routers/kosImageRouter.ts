import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authMiddleware } from '../middlewares/authMiddleware';
import { allowRoles } from '../middlewares/roleMiddleware';
import { uploadKosImage, getKosImages } from '../controllers/kosController';

const router = Router();

const imagesDir = path.join(__dirname, '../../public/images');
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}


const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, imagesDir);
    },
    filename: (_req, file, cb) => {
        const unique = `${Date.now()}-${file.originalname}`;
        cb(null, unique);
    }
});
const fileFilter = (_req: any, file: Express.Multer.File, cb: any) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};
const upload = multer({ storage, fileFilter });

router.post('/:id', authMiddleware, allowRoles('OWNER'), upload.single('image'), uploadKosImage);
router.get('/:id', getKosImages);

export default router;