import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// (SOCIETY)
export const createReview = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { kosId, comment } = req.body

        // Validasi input
        const kosIdNum = Number(kosId)
        if (!kosId || Number.isNaN(kosIdNum) || !comment || String(comment).trim() === '') {
            return res.status(400).json({ message: 'Isi kosId (number) dan comment (tidak boleh kosong)' })
        }

        const kos = await prisma.kos.findUnique({ where: { id: kosIdNum } })
        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })

        const review = await prisma.review.create({
            data: {
                kosId: kosIdNum,
                userId: user.id,
                comment: String(comment).trim()
            }
        })

        res.status(201).json({ message: 'Review berhasil ditambahkan', review })
    } catch (error) {
        res.status(500).json({ message: 'Gagal menambahkan review', error })
    }
}

// Get Reviews by Kos ID (Public)
export const getReviewsByKos = async (req: Request, res: Response) => {
    try {
        const { id } = req.params
        const reviews = await prisma.review.findMany({
            where: { kosId: parseInt(id) },
            include: {
                user: {
                    select: { id: true, name: true }
                }
            }
        })

        res.status(200).json({ reviews })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil review', error })
    }
}

export const replyToReview = async (req: Request, res: Response) => {
    try {
        const owner = (req as any).user; // dari JWT
        const { id } = req.params; // id review
        const { reply } = req.body;

        if (!reply) {
            return res.status(400).json({ message: 'Balasan tidak boleh kosong' });
        }

        // Cari review
        const review = await prisma.review.findUnique({
            where: { id: Number(id) },
            include: { kos: true }
        });

        if (!review) {
            return res.status(404).json({ message: 'Review tidak ditemukan' });
        }

        // Pastikan review milik kos owner ini
        if (review.kos.userId !== owner.id) {
            return res.status(403).json({ message: 'Kamu tidak berhak membalas review ini' });
        }

        // Update balasan
        const updatedReview = await prisma.review.update({
            where: { id: Number(id) },
            data: { reply }
        });

        res.status(200).json({ message: 'Balasan berhasil ditambahkan', review: updatedReview });
    } catch (error) {
        res.status(500).json({ message: 'Gagal membalas review', error });
    }
};