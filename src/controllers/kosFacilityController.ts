import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()


export const addFacility = async (req: Request, res: Response) => {
  const userId = (req as any).user.id
  const { kosId, facility } = req.body

  try {
    const kos = await prisma.kos.findUnique({ where: { id: kosId } })
    if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })
    if (kos.userId !== userId) return res.status(403).json({ message: 'Bukan pemilik kos ini' })

    const newFacility = await prisma.kosFacility.create({
      data: { kosId, facility }
    })

    res.status(201).json({ message: 'Fasilitas ditambahkan', facility: newFacility })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menambahkan fasilitas', error })
  }
}


export const getFacilitiesByKos = async (req: Request, res: Response) => {
  const kosId = parseInt(req.params.id)

  try {
    const facilities = await prisma.kosFacility.findMany({
      where: { kosId }
    })

    res.status(200).json({ facilities })
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil fasilitas', error })
  }
}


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
      return res.status(403).json({ message: 'Bukan pemilik kos ini' })

    await prisma.kosFacility.delete({ where: { id: facilityId } })
    res.json({ message: 'Fasilitas berhasil dihapus' })
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus fasilitas', error })
  }
}

export const updateFacility = async (req: Request, res: Response) => {
  const facilityId = parseInt(req.params.id);
  const userId = (req as any).user.id;
  const { facility } = req.body;

  try {
    const existingFacility = await prisma.kosFacility.findUnique({
      where: { id: facilityId },
      include: { kos: true }
    });

    if (!existingFacility) {
      return res.status(404).json({ message: 'Fasilitas tidak ditemukan' });
    }

    if (existingFacility.kos.userId !== userId) {
      return res.status(403).json({ message: 'Bukan pemilik kos ini' });
    }

    const updatedFacility = await prisma.kosFacility.update({
      where: { id: facilityId },
      data: { facility }
    });

    res.json({ message: 'Fasilitas berhasil diperbarui', facility: updatedFacility });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui fasilitas', error });
  }
};