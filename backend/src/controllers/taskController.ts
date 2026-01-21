import { Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';

export const getTasks = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const { page = 1, limit = 10, status, search } = req.query;

        const pageNum = Number(page);
        const limitNum = Number(limit);
        const skip = (pageNum - 1) * limitNum;

        const where: any = { userId };

        if (status) {
            where.status = status;
        }

        if (search) {
            where.title = { contains: String(search) }; // search not case insensitive in SQLite by default usually, but Prisma might helper. SQLite "contains" is usually case insensitive? No, depends. But good enough.
        }

        const [tasks, total] = await Promise.all([
            prisma.task.findMany({
                where,
                skip,
                take: limitNum,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.task.count({ where }),
        ]);

        res.json({
            data: tasks,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getTask = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const userId = req.user.userId;
        const task = await prisma.task.findFirst({ where: { id, userId } });
        if (!task) return res.status(404).json({ error: 'Task not found' });
        res.json(task);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
}

export const createTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const { title, description } = req.body;

        if (!title) return res.status(400).json({ error: 'Title is required' });

        const task = await prisma.task.create({
            data: {
                title,
                description,
                userId,
                status: 'TODO'
            },
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const id = req.params.id as string;
        const { title, description, status } = req.body;

        const task = await prisma.task.findFirst({ where: { id, userId } });
        if (!task) return res.status(404).json({ error: 'Task not found' });

        const updatedTask = await prisma.task.update({
            where: { id },
            data: { title, description, status },
        });

        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const id = req.params.id as string;

        const task = await prisma.task.findFirst({ where: { id, userId } });
        if (!task) return res.status(404).json({ error: 'Task not found' });

        await prisma.task.delete({ where: { id } });

        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const toggleTask = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.userId;
        const id = req.params.id as string;

        const task = await prisma.task.findFirst({ where: { id, userId } });
        if (!task) return res.status(404).json({ error: 'Task not found' });

        const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE'; // Simplified toggle logic

        const updatedTask = await prisma.task.update({
            where: { id },
            data: { status: newStatus },
        });

        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
}
