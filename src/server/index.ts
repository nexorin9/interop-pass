// Express API 服务入口 - 互联互通指标达成率季票进度系统

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import * as fs from 'fs';
import * as path from 'path';

// 导入路由
import indicatorsRouter from './routes/indicators';
import seasonRouter from './routes/season';
import historyRouter from './routes/history';
import reportRouter from './routes/report';
import { DataStore } from './storage';

// 启动时初始化 data 目录和默认数据
function initializeDataDir(): void {
  const dataDir = 'data';
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('Created data directory');
  }

  // 检查是否需要初始化示例数据
  const indicatorsFile = path.join(dataDir, 'indicators.json');
  if (!fs.existsSync(indicatorsFile)) {
    // 创建默认的 indicators.json
    const { IndicatorStore } = require('../engine/indicators');
    const store = new IndicatorStore();
    store.loadBuiltIn();
    const DataStore = require('./storage').DataStore;
    const dataStoreInstance = new DataStore(dataDir);
    dataStoreInstance.saveIndicators(store.getAll());
    console.log('Initialized default indicators data');
  }
}

initializeDataDir();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志中间件
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// API 路由
app.use('/api/indicators', indicatorsRouter);
app.use('/api/season-state', seasonRouter);
app.use('/api/history', historyRouter);
app.use('/api/report', reportRouter);

// 关卡路由（独立于 season-state）
app.get('/api/gates', (req: Request, res: Response) => {
  // 动态导入避免循环依赖
  const { SeasonMachine } = require('../engine/season');
  const { GradeCalculator } = require('../engine/calculator');
  const { IndicatorStore } = require('../engine/indicators');

  const indicatorStore = new IndicatorStore();
  indicatorStore.loadBuiltIn();
  const gradeCalculator = new GradeCalculator(indicatorStore.getAll());
  const seasonMachine = new SeasonMachine(indicatorStore.getAll(), gradeCalculator);

  const gates = seasonMachine.getAllGates();
  const nextGate = seasonMachine.getNextGate();
  const progress = seasonMachine.calculateGateProgress();

  res.json({
    success: true,
    data: {
      gates,
      nextGate,
      gateProgress: progress,
    },
  });
});

// 趋势报告（独立于 history）
app.get('/api/trend', (req: Request, res: Response) => {
  const { HistoryTracker } = require('../engine/history');
  const days = parseInt(req.query.days as string) || 30;
  const historyTracker = new HistoryTracker('data');
  const report = historyTracker.generateTrendReport(days);
  res.json({ success: true, data: report });
});

// 健康检查
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理中间件
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: true,
    message: err.message || 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`InteropPass API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

export default app;