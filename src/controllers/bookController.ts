import { Request, Response } from 'express'
import { PrismaClient, BookingStatus } from '@prisma/client'

const prisma = new PrismaClient()

// Create Booking (SOCIETY only) - User mengajukan sewa kos
export const createBooking = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { kosId, start_date, end_date } = req.body

        if (!kosId || !start_date || !end_date) {
            return res.status(400).json({ message: 'Lengkapi data booking: kosId, start_date, end_date diperlukan' })
        }

        const kos = await prisma.kos.findUnique({ where: { id: Number(kosId) } })
        if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })

        // Validasi tanggal
        const startDate = new Date(start_date)
        const endDate = new Date(end_date)
        if (startDate >= endDate) {
            return res.status(400).json({ message: 'Tanggal akhir harus setelah tanggal mulai' })
        }

        const booking = await prisma.book.create({
            data: {
                kosId: Number(kosId),
                userId: user.id,
                start_date: startDate,
                end_date: endDate,
                status: 'PENDING'
            },
            include: {
                kos: { select: { id: true, name: true, address: true, price_per_month: true } }
            }
        })

        res.status(201).json({ 
            message: 'Pengajuan sewa kos berhasil dibuat, menunggu persetujuan pemilik', 
            booking 
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal membuat booking', error })
    }
}


// Get My Bookings (SOCIETY) - Lihat semua pengajuan sewa yang user buat
export const getMyBookings = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const bookings = await prisma.book.findMany({
            where: { userId: user.id },
            include: { 
                kos: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        price_per_month: true,
                        images: { take: 1, select: { file: true } }
                    }
                }
            },
            orderBy: { id: 'desc' }
        })

        res.status(200).json({ 
            message: 'Berhasil mengambil daftar booking Anda',
            total: bookings.length,
            bookings 
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data booking', error })
    }
}

// Get Bookings by Owner (OWNER) - Lihat semua pengajuan sewa untuk kos yang dimiliki
export const getBookingsByOwner = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user

        const kosList = await prisma.kos.findMany({
            where: { userId: user.id },
            select: { id: true }
        })
        const kosIds = kosList.map(kos => kos.id)

        if (kosIds.length === 0) {
            return res.status(200).json({ 
                message: 'Anda belum memiliki kos',
                total: 0,
                bookings: [] 
            })
        }

        const bookings = await prisma.book.findMany({
            where: { kosId: { in: kosIds } },
            include: { 
                kos: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        price_per_month: true
                    }
                },
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true
                    }
                }
            },
            orderBy: { id: 'desc' }
        })

        // Group by status untuk kemudahan frontend
        const pending = bookings.filter(b => b.status === 'PENDING')
        const accepted = bookings.filter(b => b.status === 'ACCEPT')
        const rejected = bookings.filter(b => b.status === 'REJECT')

        res.status(200).json({ 
            message: 'Berhasil mengambil daftar booking untuk kos Anda',
            total: bookings.length,
            summary: {
                pending: pending.length,
                accepted: accepted.length,
                rejected: rejected.length
            },
            bookings 
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data booking', error })
    }
}

// Update Booking Status (OWNER) - Terima atau tolak pengajuan sewa
export const updateBookingStatus = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { id } = req.params
        const { status } = req.body

        if (!status) {
            return res.status(400).json({ message: 'Status diperlukan (ACCEPT atau REJECT)' })
        }

        if (!['ACCEPT', 'REJECT'].includes(status)) {
            return res.status(400).json({ message: 'Status tidak valid. Gunakan ACCEPT atau REJECT' })
        }

        const booking = await prisma.book.findUnique({
            where: { id: parseInt(id) },
            include: { 
                kos: true,
                user: { select: { id: true, name: true, email: true } }
            }
        })

        if (!booking) return res.status(404).json({ message: 'Booking tidak ditemukan' })
        if (booking.kos.userId !== user.id) {
            return res.status(403).json({ message: 'Anda tidak berhak mengubah booking ini (bukan kos milik Anda)' })
        }

        // Cegah perubahan status jika sudah ACCEPT atau REJECT
        if (booking.status !== 'PENDING') {
            return res.status(400).json({ 
                message: `Booking sudah ${booking.status === 'ACCEPT' ? 'diterima' : 'ditolak'} sebelumnya`,
                currentStatus: booking.status
            })
        }

        const updated = await prisma.book.update({
            where: { id: booking.id },
            data: { status: status as BookingStatus },
            include: {
                kos: { select: { id: true, name: true, address: true } },
                user: { select: { id: true, name: true, email: true } }
            }
        })

        const action = status === 'ACCEPT' ? 'diterima' : 'ditolak'
        res.status(200).json({ 
            message: `Pengajuan sewa berhasil ${action}`, 
            booking: updated 
        })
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

// Generate Invoice untuk Booking yang sudah ACCEPT (SOCIETY)
export const generateInvoice = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { id } = req.params

        const booking = await prisma.book.findUnique({
            where: { id: Number(id) },
            include: {
                kos: {
                    include: {
                        user: { select: { id: true, name: true, email: true, phone: true } },
                        images: { take: 1, select: { file: true } }
                    }
                },
                user: { select: { id: true, name: true, email: true, phone: true } }
            }
        })

        if (!booking) {
            return res.status(404).json({ message: 'Booking tidak ditemukan' })
        }

        // Validasi: hanya pemilik booking yang bisa generate invoice
        if (booking.userId !== user.id) {
            return res.status(403).json({ message: 'Anda tidak berhak mengakses invoice ini' })
        }

        // Hanya booking yang ACCEPT yang bisa generate invoice
        if (booking.status !== 'ACCEPT') {
            return res.status(400).json({ 
                message: 'Invoice hanya bisa dibuat untuk booking yang sudah diterima',
                currentStatus: booking.status
            })
        }

        // Hitung durasi dan total
        const startDate = new Date(booking.start_date)
        const endDate = new Date(booking.end_date)
        const durationMs = endDate.getTime() - startDate.getTime()
        const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24))
        const durationMonths = Math.ceil(durationDays / 30)
        
        const pricePerMonth = booking.kos.price_per_month
        const subtotal = pricePerMonth * durationMonths
        const adminFee = subtotal * 0.05 // 5% admin fee
        const total = subtotal + adminFee

        // Format rupiah
        const formatRupiah = (amount: number) => 'Rp' + amount.toLocaleString('id-ID')

        const invoice = {
            invoiceNumber: `INV-${booking.id.toString().padStart(6, '0')}`,
            invoiceDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 hari dari sekarang
            status: 'UNPAID', // Bisa dikembangkan dengan payment gateway
            booking: {
                id: booking.id,
                start_date: booking.start_date,
                end_date: booking.end_date,
                duration: {
                    days: durationDays,
                    months: durationMonths
                }
            },
            kos: {
                id: booking.kos.id,
                name: booking.kos.name,
                address: booking.kos.address,
                price_per_month: formatRupiah(pricePerMonth),
                owner: booking.kos.user
            },
            tenant: booking.user,
            pricing: {
                price_per_month: formatRupiah(pricePerMonth),
                duration_months: durationMonths,
                subtotal: formatRupiah(subtotal),
                admin_fee: formatRupiah(adminFee),
                total: formatRupiah(total),
                total_numeric: total // untuk integrasi payment
            }
        }

        res.status(200).json({
            message: 'Invoice berhasil dibuat',
            invoice
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal membuat invoice', error })
    }
}

// Get Booking History untuk User (SOCIETY) - semua status
export const getUserBookingHistory = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { status, page = '1', limit = '10' } = req.query

        const pageNum = parseInt(page as string)
        const limitNum = parseInt(limit as string)
        const skip = (pageNum - 1) * limitNum

        let whereClause: any = { userId: user.id }
        if (status && ['PENDING', 'ACCEPT', 'REJECT'].includes(status as string)) {
            whereClause.status = status
        }

        const [bookings, total] = await Promise.all([
            prisma.book.findMany({
                where: whereClause,
                include: {
                    kos: {
                        select: {
                            id: true,
                            name: true,
                            address: true,
                            price_per_month: true,
                            images: { take: 1, select: { file: true } },
                            user: { select: { name: true, phone: true } }
                        }
                    }
                },
                orderBy: { id: 'desc' },
                skip,
                take: limitNum
            }),
            prisma.book.count({ where: whereClause })
        ])

        // Hitung statistik
        const stats = {
            total: await prisma.book.count({ where: { userId: user.id } }),
            pending: await prisma.book.count({ where: { userId: user.id, status: 'PENDING' } }),
            accepted: await prisma.book.count({ where: { userId: user.id, status: 'ACCEPT' } }),
            rejected: await prisma.book.count({ where: { userId: user.id, status: 'REJECT' } })
        }

        res.status(200).json({
            message: 'History booking berhasil diambil',
            stats,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum)
            },
            bookings
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil history booking', error })
    }
}

// Get All Booking History untuk Admin/Owner (OWNER) - semua booking semua user
export const getAllBookingHistory = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user
        const { status, page = '1', limit = '10', search } = req.query

        const pageNum = parseInt(page as string)
        const limitNum = parseInt(limit as string)
        const skip = (pageNum - 1) * limitNum

        // Filter untuk kos milik owner ini saja
        const kosList = await prisma.kos.findMany({
            where: { userId: user.id },
            select: { id: true }
        })
        const kosIds = kosList.map(k => k.id)

        if (kosIds.length === 0) {
            return res.status(200).json({
                message: 'Anda belum memiliki kos',
                stats: { total: 0, pending: 0, accepted: 0, rejected: 0 },
                pagination: { page: pageNum, limit: limitNum, total: 0, totalPages: 0 },
                bookings: []
            })
        }

        let whereClause: any = { kosId: { in: kosIds } }
        
        if (status && ['PENDING', 'ACCEPT', 'REJECT'].includes(status as string)) {
            whereClause.status = status
        }

        if (search) {
            whereClause.OR = [
                { user: { name: { contains: search as string } } },
                { user: { email: { contains: search as string } } },
                { kos: { name: { contains: search as string } } }
            ]
        }

        const [bookings, total] = await Promise.all([
            prisma.book.findMany({
                where: whereClause,
                include: {
                    kos: {
                        select: {
                            id: true,
                            name: true,
                            address: true,
                            price_per_month: true
                        }
                    },
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true
                        }
                    }
                },
                orderBy: { id: 'desc' },
                skip,
                take: limitNum
            }),
            prisma.book.count({ where: whereClause })
        ])

        // Statistik keseluruhan
        const stats = {
            total: await prisma.book.count({ where: { kosId: { in: kosIds } } }),
            pending: await prisma.book.count({ where: { kosId: { in: kosIds }, status: 'PENDING' } }),
            accepted: await prisma.book.count({ where: { kosId: { in: kosIds }, status: 'ACCEPT' } }),
            rejected: await prisma.book.count({ where: { kosId: { in: kosIds }, status: 'REJECT' } })
        }

        res.status(200).json({
            message: 'History semua booking berhasil diambil',
            stats,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum)
            },
            bookings
        })
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil history booking', error })
    }
}