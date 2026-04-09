import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRouter from './api';
import { errorMiddleware } from './api/middlewares/error.middleware';
import logger from './infrastructure/logger/winston.logger';

const app = express();

// 安全中间件
app.use(helmet());

// CORS 配置
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173'],
    credentials: true,
  })
);

// 请求体解析
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// HTTP 请求日志
app.use(
  morgan('combined', {
    stream: {
      write: (message: string) => {
        logger.info(message.trim());
      },
    },
  })
);

// API 路由
app.use('/api', apiRouter);

// 全局错误处理
app.use(errorMiddleware);

// 404 处理
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: '请求的资源不存在',
    },
  });
});

export default app;
