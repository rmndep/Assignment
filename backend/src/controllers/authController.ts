import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'access_secret';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret';

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
            },
        });

        res.status(201).json({ message: 'User created successfully', userId: user.id });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const accessToken = jwt.sign({ userId: user.id }, ACCESS_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });

        // Store refresh token
        const refreshTokens = JSON.parse(user.refreshTokens || '[]');
        refreshTokens.push(refreshToken);

        await prisma.user.update({
            where: { id: user.id },
            data: { refreshTokens: JSON.stringify(refreshTokens) },
        });

        res.json({ accessToken, refreshToken });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const refresh = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(401).json({ error: 'Refresh token required' });

        let payload: any;
        try {
            payload = jwt.verify(refreshToken, REFRESH_SECRET);
        } catch (e) {
            return res.status(403).json({ error: 'Invalid refresh token' });
        }

        const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        if (!user) return res.status(403).json({ error: 'User not found' });

        const refreshTokens = JSON.parse(user.refreshTokens || '[]');
        if (!refreshTokens.includes(refreshToken)) {
            return res.status(403).json({ error: 'Invalid refresh token' });
        }

        // Rotate tokens
        const newAccessToken = jwt.sign({ userId: user.id }, ACCESS_SECRET, { expiresIn: '15m' });
        const newRefreshToken = jwt.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });

        const newRefreshTokens = refreshTokens.filter((t: string) => t !== refreshToken);
        newRefreshTokens.push(newRefreshToken);

        await prisma.user.update({
            where: { id: user.id },
            data: { refreshTokens: JSON.stringify(newRefreshTokens) },
        });

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const logout = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) return res.status(200).json({ message: 'Logged out' });

        // We can't verify the user without a valid refresh token payload if we just want to remove it blindly, 
        // but usually we want to find the user who HAS this token. 
        // For simplicity, let's decode it unsafe or search users? 
        // Better: decode verify.
        let payload: any;
        try {
            payload = jwt.verify(refreshToken, REFRESH_SECRET);
        } catch (e) {
            return res.status(200).json({ message: 'Logged out' }); // Already invalid
        }

        const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        if (user) {
            const refreshTokens = JSON.parse(user.refreshTokens || '[]');
            const newRefreshTokens = refreshTokens.filter((t: string) => t !== refreshToken);
            await prisma.user.update({
                where: { id: user.id },
                data: { refreshTokens: JSON.stringify(newRefreshTokens) }
            });
        }

        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
