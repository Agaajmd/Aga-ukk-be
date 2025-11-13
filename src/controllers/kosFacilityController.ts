import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()


// CREATE - Tambah fasilitas baru untuk kos (OWNER only)
export const addFacility = async (req: Request, res: Response) => {
  const userId = (req as any).user.id
  const { kosId, facility } = req.body

  try {
    // Validasi input
    if (!kosId || !facility) {
      return res.status(400).json({ message: 'kosId dan facility wajib diisi' })
    }

    // Validasi kos
    const kos = await prisma.kos.findUnique({ where: { id: Number(kosId) } })
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })
    if (kos.userId !== userId) return res.status(403).json({ message: 'Anda bukan pemilik kos ini' })

    // Cek duplikasi fasilitas untuk kos yang sama
    const existingFacility = await prisma.kosFacility.findFirst({
      where: { 
        kosId: Number(kosId), 
        facility: facility.trim() 
      }
    })
    if (existingFacility) {
      return res.status(400).json({ message: 'Fasilitas ini sudah ada untuk kos ini' })
    }

    const newFacility = await prisma.kosFacility.create({
      data: { 
        kosId: Number(kosId), 
        facility: facility.trim() 
      },
      include: {
        kos: {
          select: { id: true, name: true }
        }
      }
    })

    res.status(201).json({ 
      message: 'Fasilitas berhasil ditambahkan', 
      facility: newFacility 
    })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menambahkan fasilitas', error })
  }
}


// READ - Dapatkan semua fasilitas untuk kos tertentu (PUBLIC)
export const getFacilitiesByKos = async (req: Request, res: Response) => {
  const kosId = parseInt(req.params.id)

  try {
    // Validasi kos ada
    const kos = await prisma.kos.findUnique({ 
      where: { id: kosId },
      select: { id: true, name: true }
    })
    if (!kos) {
      return res.status(404).json({ message: 'Kos tidak ditemukan' })
    }

    const facilities = await prisma.kosFacility.findMany({
      where: { kosId },
      orderBy: { id: 'asc' }
    })

    res.status(200).json({ 
      message: 'Berhasil mengambil fasilitas',
      kos: kos,
      total: facilities.length,
      facilities 
    })
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil fasilitas', error })
  }
}


// DELETE - Hapus fasilitas (OWNER only)
export const deleteFacility = async (req: Request, res: Response) => {
  const facilityId = parseInt(req.params.id)
  const userId = (req as any).user.id

  try {
    const facility = await prisma.kosFacility.findUnique({
      where: { id: facilityId },
      include: { kos: true }
    })

    if (!facility) return res.status(404).json({ message: 'Fasilitas tidak ditemukan' })
    if (facility.kos.userId !== userId)
      return res.status(403).json({ message: 'Anda bukan pemilik kos ini' })

    await prisma.kosFacility.delete({ where: { id: facilityId } })
    res.json({ 
      message: 'Fasilitas berhasil dihapus',
      deletedFacility: {
        id: facility.id,
        facility: facility.facility,
        kosId: facility.kosId
      }
    })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus fasilitas', error })
  }
}

// UPDATE - Perbarui fasilitas (OWNER only)
export const updateFacility = async (req: Request, res: Response) => {
  const facilityId = parseInt(req.params.id);
  const userId = (req as any).user.id;
  const { facility } = req.body;

  try {
    // Validasi input
    if (!facility || facility.trim() === '') {
      return res.status(400).json({ message: 'Nama fasilitas wajib diisi' });
    }

    const existingFacility = await prisma.kosFacility.findUnique({
      where: { id: facilityId },
      include: { kos: true }
    });

    if (!existingFacility) {
      return res.status(404).json({ message: 'Fasilitas tidak ditemukan' });
    }

    if (existingFacility.kos.userId !== userId) {
      return res.status(403).json({ message: 'Anda bukan pemilik kos ini' });
    }

    // Cek duplikasi fasilitas untuk kos yang sama (kecuali fasilitas ini sendiri)
    const duplicate = await prisma.kosFacility.findFirst({
      where: {
        kosId: existingFacility.kosId,
        facility: facility.trim(),
        id: { not: facilityId }
      }
    })
    if (duplicate) {
      return res.status(400).json({ message: 'Fasilitas dengan nama ini sudah ada untuk kos ini' })
    }

    const updatedFacility = await prisma.kosFacility.update({
      where: { id: facilityId },
      data: { facility: facility.trim() },
      include: {
        kos: {
          select: { id: true, name: true }
        }
      }
    });

    res.json({ 
      message: 'Fasilitas berhasil diperbarui', 
      facility: updatedFacility 
    });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui fasilitas', error });
  }
};