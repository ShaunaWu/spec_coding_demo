import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import app from './app';
import { connectRedis, disconnectRedis } from './infrastructure/cache/redis.client';
import logger from './infrastructure/logger/winston.logger';

// 加载环境变量
dotenv.config();

const prisma = new PrismaClient();
const PORT = parseInt(process.env.PORT || '3000', 10);

async function startServer() {
  try {
    // 连接数据库
    await prisma.$connect();
    logger.info('Database connected');

    // 连接 Redis
    await connectRedis();

    // 启动 HTTP 服务
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

// 优雅关闭
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  await disconnectRedis();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received: closing HTTP server');
  await disconnectRedis();
  await prisma.$disconnect();
  process.exit(0);
});

// 未捕获异常处理
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', reason);
  process.exit(1);
});

startServer();
