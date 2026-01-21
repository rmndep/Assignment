import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import path from 'path';

// Resolve absolute path to prisma/dev.db based on CWD (backend root)
const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');

// @ts-ignore
const prisma = new PrismaClient({
    datasources: {
        db: {
            url: `file:${dbPath}`,
        },
    },
});

export default prisma;
