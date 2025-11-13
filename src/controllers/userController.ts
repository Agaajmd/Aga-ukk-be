import type { Request, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()


export const registerUser = async (req: Request, res: Response) => {
    const { name, email, password, phone, role } = req.body

    try {
        // Cek email sudah terdaftar
        const existingUser = await prisma.user.findUnique({ where: { email } })
        if (existingUser) {
            return res.status(400).json({ message: 'Email sudah terdaftar' })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Simpan ke DB
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                phone,
                role
            }
        })


        return res.status(201).json({
            message: 'Registrasi berhasil.',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error })
    }
}


export const loginUser = async (req: Request, res: Response) => {
    const { email, password } = req.body

    try {
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
            return res.status(404).json({ message: 'User tidak ditemukan' })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.status(401).json({ message: 'Password salah' })
        }

        // Buat token
        const secret = process.env.JWT_SECRET || 'rahasia_super_aman'
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role
            },
            secret,
            { expiresIn: '2d' }
        )

        return res.status(200).json({
            message: 'Login berhasil',
            token,
            role: user.role,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error })
    }
}


export const getUserData = (req: Request, res: Response) => {
    const user = (req as any).user
    if (!user) return res.status(401).json({ message: 'Unauthorized' })

    res.status(200).json({
        message: 'Berhasil mengambil data user',
        user
    })
}

export const deleteUser = async (req: Request, res: Response) => {
    const { id } = req.params

    try {
        const user = await prisma.user.findUnique({ where: { id: Number(id) } })
        if (!user) {
            return res.status(404).json({ message: 'User tidak ditemukan' })
        }

        await prisma.user.delete({ where: { id: Number(id) } })
        return res.status(200).json({ message: 'User berhasil dihapus' })
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error })
    }
}

export const getAllUsers = async (_req: Request, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true
            }
        })
        return res.status(200).json({ users })
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error })
    }
}

export const getUserById = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const user = await prisma.user.findUnique({
            where: { id: Number(id) },
            select: {
                id: true,
                name: true,
                email: true,
                password: true,
                phone: true,
                role: true
            }
        });

        if (!user) {
            return res.status(404).json({ message: 'User tidak ditemukan.' });
        }

        res.status(200).json({ message: 'Berhasil mengambil data user.', user });
    } catch (error: any) {
        res.status(500).json({ message: 'Terjadi kesalahan.', error: error.message });
    }
};

// Update Profile (SOCIETY & OWNER) - Update data diri sendiri
export const updateUser = async (req: Request, res: Response) => {
    try {
        const userLogin = (req as any).user; // dari authMiddleware
        const { name, email, password, phone } = req.body;

        // Validasi: minimal 1 field harus diisi
        if (!name && !email && !password && !phone) {
            return res.status(400).json({ 
                message: "Minimal 1 field harus diisi (name, email, password, atau phone)" 
            });
        }

        // Cari user dari token
        const existingUser = await prisma.user.findUnique({
            where: { id: userLogin.id },
        });
        if (!existingUser) {
            return res.status(404).json({ message: "User tidak ditemukan" });
        }

        // Cek email baru jika diubah (tidak boleh sama dengan email user lain)
        if (email && email !== existingUser.email) {
            const emailExists = await prisma.user.findUnique({
                where: { email }
            });
            if (emailExists) {
                return res.status(400).json({ message: "Email sudah digunakan oleh user lain" });
            }
        }

        // Hash password jika diubah
        let hashedPassword = existingUser.password;
        if (password) {
            if (password.length < 6) {
                return res.status(400).json({ message: "Password minimal 6 karakter" });
            }
            hashedPassword = await bcrypt.hash(password, 10);
        }

        // Update data
        const updatedUser = await prisma.user.update({
            where: { id: userLogin.id },
            data: {
                name: name || existingUser.name,
                email: email || existingUser.email,
                password: hashedPassword,
                phone: phone || existingUser.phone,
            },
            select: { id: true, name: true, email: true, phone: true, role: true },
        });

        res.status(200).json({
            message: "Profil berhasil diperbarui",
            user: updatedUser,
        });
    } catch (error) {
        res.status(500).json({ message: "Gagal update profil", error });
    }
};
