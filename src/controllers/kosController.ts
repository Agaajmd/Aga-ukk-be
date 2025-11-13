import type { Request, Response } from 'express'
import { PrismaClient, Gender } from '@prisma/client'


const prisma = new PrismaClient()

function formatRupiah(amount: number): string {
    return 'Rp' + amount.toLocaleString('id-ID');
}

function getBaseUrl(req: Request): string {
    // e.g. http://localhost:3000
    const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol
    const host = req.get('host')
    return `${proto}://${host}`
}

function normalizeImagePath(file: string): string {
    if (!file) return ''
    // Ensure path like /images/filename.ext
    if (file.startsWith('/images/')) return file
    if (file.startsWith('images/')) return `/${file}`
    // Sometimes only filename was stored
    return `/images/${file}`
}

function withImageUrls(req: Request, kos: any) {
    const base = getBaseUrl(req)
    const images = (kos.images || []).map((img: any) => {
        const path = normalizeImagePath(img.file)
        return {
            ...img,
            file: path,
            url: `${base}${path}`
        }
    })

    return {
        ...kos,
        images
    }
}

// CREATE KOS
export const createKos = async (req: Request, res: Response) => {
    const { name, address, price_per_month, gender } = req.body
    const userId = (req as any).user.id
    const files = (req as any).files as Express.Multer.File[] | undefined

    try {
        // Buat kos dulu
        const kos = await prisma.kos.create({
            data: {
                name,
                address,
                price_per_month: Number(price_per_month),
                gender,
                userId
            }
        })

        // Simpan gambar jika ada dan kumpulkan hasilnya
        let images: any[] = [];
        if (files && files.length > 0) {
            images = await Promise.all(files.map(async (file) => {
                const img = await prisma.kosImage.create({
                    data: {
                        kosId: kos.id,
                        file: `/images/${file.filename}`
                    }
                });
                return img;
            }));
        }

        res.status(201).json({ message: 'Kos berhasil dibuat', kos, images })
    } catch (error) {
        res.status(500).json({ message: 'Gagal membuat kos', error })
    }
}

// GET ALL KOS
export const getAllKos = async (req: Request, res: Response) => {
    try {
        const kosList = await prisma.kos.findMany({
            include: { user: true, images: true, facilities: true, reviews: true }
        });

        const formattedKosList = kosList.map(k => {
            const withImgs = withImageUrls(req, k)
            return {
                ...withImgs,
                price_per_month: formatRupiah(k.price_per_month)
            }
        })

        res.json(formattedKosList);
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data kos', error });
    }
}

// GET DETAIL KOS
export const getKosById = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const kos = await prisma.kos.findUnique({
            where: { id: Number(id) },
            include: { user: true, images: true, facilities: true, reviews: true }
        });

        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });

        const withImgs = withImageUrls(req, kos)
        const formattedKos = {
            ...withImgs,
            price_per_month: formatRupiah(kos.price_per_month)
        }

        res.json(formattedKos);
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data kos', error });
    }
}

// UPDATE KOS
export const updateKos = async (req: Request, res: Response) => {
    const { id } = req.params
    const { name, address, price_per_month, gender } = req.body
    const userId = (req as any).user.id

    try {
        const kos = await prisma.kos.findUnique({ where: { id: Number(id) } })
        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })
        if (kos.userId !== userId) return res.status(403).json({ message: 'Bukan milikmu!' })

        const updatedKos = await prisma.kos.update({
            where: { id: Number(id) },
            data: {
                name,
                address,
                price_per_month: price_per_month !== undefined ? Number(price_per_month) : kos.price_per_month,
                gender
            }
        })

        res.json({ message: 'Kos berhasil diperbarui', kos: updatedKos })
    } catch (error) {
        res.status(500).json({ message: 'Gagal update kos', error })
    }
}

// DELETE KOS
export const deleteKos = async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = (req as any).user.id;

    try {
        const kos = await prisma.kos.findUnique({ where: { id: Number(id) } });
        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' });
        if (kos.userId !== userId) return res.status(403).json({ message: 'Bukan milikmu!' });

        // Hapus semua data terkait
        await prisma.kosImage.deleteMany({ where: { kosId: Number(id) } });
        await prisma.kosFacility.deleteMany({ where: { kosId: Number(id) } });
        await prisma.review.deleteMany({ where: { kosId: Number(id) } });
        await prisma.book.deleteMany({ where: { kosId: Number(id) } });

        // Hapus kos
        await prisma.kos.delete({ where: { id: Number(id) } });

        res.json({ message: 'Kos berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: 'Gagal hapus kos', error });
    }
}

export const getKosByGender = async (req: Request, res: Response) => {
    try {
        const { gender } = req.query;

        if (!gender || typeof gender !== 'string') {
            return res.status(400).json({ message: 'Parameter gender diperlukan (MALE/FEMALE/ALL)' });
        }

        // Ubah ke uppercase dan cast ke enum Gender
        const genderEnum = gender.toUpperCase() as Gender;

        if (!Object.values(Gender).includes(genderEnum)) {
            return res.status(400).json({ message: `Gender "${gender}" tidak valid. Gunakan MALE, FEMALE, atau ALL.` });
        }

        const kosList = await prisma.kos.findMany({
            where: { gender: genderEnum },
            include: { user: true, images: true, facilities: true, reviews: true }
        });

        if (kosList.length === 0) {
            return res.status(404).json({ message: `Tidak ada kos dengan gender "${genderEnum}".` });
        }

        const formatted = kosList.map(k => {
            const withImgs = withImageUrls(req, k)
            return {
                ...withImgs,
                price_per_month: formatRupiah(k.price_per_month)
            }
        })

        res.status(200).json({ kos: formatted });
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data kos', error });
    }
};

export const uploadKosImage = async (req: Request, res: Response) => {
    const kosId = parseInt(req.params.id)
    const userId = (req as any).user.id
    const file = req.file

    try {
        const kos = await prisma.kos.findUnique({ where: { id: kosId } })
        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })
        if (kos.userId !== userId) return res.status(403).json({ message: 'Bukan pemilik kos ini' })

        const storedPath = file?.filename ? normalizeImagePath(file.filename) : 'no-image.png'
        const image = await prisma.kosImage.create({
            data: {
                kosId,
                file: storedPath
            }
        })

        const withUrl = withImageUrls(req, { images: [image] })
        res.status(201).json({ message: 'Gambar berhasil diunggah', image: withUrl.images[0] })
    } catch (error) {
        res.status(500).json({ message: 'Gagal upload gambar', error })
    }
}

export const getKosImages = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const images = await prisma.kosImage.findMany({
            where: { kosId: Number(id) }
        });
        const withUrls = (images || []).map(img => {
            const path = normalizeImagePath(img.file)
            return { ...img, file: path, url: `${getBaseUrl(req)}${path}` }
        })
        res.json({ message: 'Berhasil mengambil gambar', images: withUrls });
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil gambar', error });
    }
};
