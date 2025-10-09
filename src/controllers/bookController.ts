import { Request, Response } from 'express'
import { PrismaClient, BookingStatus } from '@prisma/client'

const prisma = new PrismaClient()

// Create Booking (SOCIETY only)
export const createBooking = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { kosId, start_date, end_date } = req.body

        if (!kosId || !start_date || !end_date) {
            return res.status(400).json({ message: 'Lengkapi data booking' })
        }

        const kos = await prisma.kos.findUnique({ where: { id: Number(kosId) } })
        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })

        const booking = await prisma.book.create({
            data: {
                kosId: Number(kosId),
                userId: user.id,
                start_date: new Date(start_date),
                end_date: new Date(end_date),
                status: 'PENDING'
            }
        })

        res.status(201).json({ message: 'Booking berhasil', booking })
    } catch (error) {
        res.status(500).json({ message: 'Gagal booking', error })
    }
}


export const getMyBookings = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const bookings = await prisma.book.findMany({
            where: { userId: user.id },
            include: { kos: true }
        })

        res.status(200).json({ bookings })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data booking', error })
    }
}

export const getBookingsByOwner = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user

        const kosList = await prisma.kos.findMany({
            where: { userId: user.id },
            select: { id: true }
        })
        const kosIds = kosList.map(kos => kos.id)

        const bookings = await prisma.book.findMany({
            where: { kosId: { in: kosIds } },
            include: { kos: true, user: true }
        })

        res.status(200).json({ bookings })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data booking', error })
    }
}

export const updateBookingStatus = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { id } = req.params
        const { status } = req.body

        if (!['ACCEPT', 'REJECT'].includes(status)) {
            return res.status(400).json({ message: 'Status tidak valid' })
        }

        const booking = await prisma.book.findUnique({
            where: { id: parseInt(id) },
            include: { kos: true }
        })

        if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan' })
        if (booking.kos.userId !== user.id) {
            return res.status(403).json({ message: 'Bukan kos milik Anda' })
        }

        const updated = await prisma.book.update({
            where: { id: booking.id },
            data: { status: status as BookingStatus }
        })

        res.status(200).json({ message: 'Status booking diperbarui', updated })
    } catch (error) {
        res.status(500).json({ message: 'Gagal memperbarui status', error })
    }
}

export const deleteBooking = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { id } = req.params;

        const booking = await prisma.book.findUnique({
            where: { id: Number(id) }
        });
        if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan' });
        if (booking.userId !== user.id) {
            return res.status(403).json({ message: 'Anda tidak berhak menghapus booking ini' });
        }

        await prisma.book.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({ message: 'Booking berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: 'Gagal menghapus booking', error });
    }
};

export const getBookingByDate = async (req: Request, res: Response) => {
    try {
        const userLogin = (req as any).user // dari JWT token
        const { date, month, year } = req.query

        // Pastikan salah satu parameter ada
        if (!date && !(month && year)) {
            return res.status(400).json({ message: 'Harap isi parameter date atau month & year' })
        }

        let filter: any = {}

        if (date) {
            // Filter berdasarkan tanggal penuh (YYYY-MM-DD)
            const startDate = new Date(date as string)
            const endDate = new Date(date as string)
            endDate.setDate(endDate.getDate() + 1)

            filter.start_date = { gte: startDate, lt: endDate }
        }

        if (month && year) {
            // Filter berdasarkan bulan & tahun
            const startDate = new Date(Number(year), Number(month) - 1, 1)
            const endDate = new Date(Number(year), Number(month), 1)

            filter.start_date = { gte: startDate, lt: endDate }
        }

        const bookings = await prisma.book.findMany({
            where: {
                kos: { userId: userLogin.id },
                ...filter
            },
            include: {
                kos: { select: { id: true, name: true, address: true } },
                user: { select: { id: true, name: true, email: true } }
            },
            orderBy: { start_date: 'desc' }
        })

        res.status(200).json({
            message: 'Histori booking berhasil diambil',
            total: bookings.length,
            bookings
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil histori booking', error })
    }
}