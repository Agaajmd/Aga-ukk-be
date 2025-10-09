import { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia_super_aman'


export const registerUser = async (req: Request, res: Response) => {
  const { name, email, password, phone, role } = req.body

  if (!name || !email || !password || !phone || !role) {
    return res.status(400).json({ message: 'Semua field wajib diisi.', error: 'Field kosong' })
  }

  if (role !== 'OWNER' && role !== 'SOCIETY') {
    return res.status(400).json({ message: 'Role hanya boleh OWNER atau SOCIETY', error: 'Role tidak valid' })
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return res.status(409).json({ message: 'Email sudah digunakan.', error: 'Email duplicate' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        role,
      },
    })

    res.status(201).json({
      message: 'Registrasi berhasil.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: phone,
        role: user.role
      }
    })
  } catch (error: any) {
    res.status(500).json({ message: 'Terjadi kesalahan saat registrasi.', error: error.message })
  }
}

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi.', error: 'Field kosong' })
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } })

    if (!user) {
      return res.status(404).json({ message: 'Email tidak ditemukan.', error: 'User not found' })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Password salah.', error: 'Invalid credentials' })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      // { expiresIn: '1d' }
    )

    res.status(200).json({ message: 'Login berhasil.', token })
  } catch (error: any) {
    res.status(500).json({ message: 'Terjadi kesalahan saat login.', error: error.message })
  }
}
