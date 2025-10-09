// import type { Request, Response } from 'express'
// import { PrismaClient } from '@prisma/client'
// import path from 'path'
// import fs from 'fs'

// const prisma = new PrismaClient()

// // ✅ Upload gambar kos
// export const uploadKosImage = async (req: Request, res: Response) => {
//     const kosId = parseInt(req.params.id)
//     const userId = (req as any).user.id
//     const file = req.file

//     try {
//         const kos = await prisma.kos.findUnique({ where: { id: kosId } })
//         if (!kos) return res.status(404).json({ message: 'Kos tidak ditemukan' })
//         if (kos.userId !== userId) return res.status(403).json({ message: 'Bukan pemilik kos ini' })

//         const image = await prisma.kosImage.create({
//             data: {
//                 kosId,
//                 file: file?.filename || 'no-image.png'
//             }
//         })

//         res.status(201).json({ message: 'Gambar berhasil diunggah', image })
//     } catch (error) {
//         res.status(500).json({ message: 'Gagal upload gambar', error })
//     }
// }

// export const getKosImages = async (req: Request, res: Response) => {
//     const { id } = req.params;
//     try {
//         const images = await prisma.kosImage.findMany({
//             where: { kosId: Number(id) } 
//         });
//         res.json({ message: 'Berhasil mengambil gambar', images });
//     } catch (error) {
//         res.status(500).json({ message: 'Gagal mengambil gambar', error });
//     }
// };
