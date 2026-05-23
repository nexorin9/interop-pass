// 历史记录路由

import { Router } from 'express';
import {
  getHistory,
  getTrendReport,
  getAllRecords,
  clearHistory,
  recordProgress,
} from '../controllers/historyController';

const router = Router();

// GET /api/history - 返回历史趋势数据
router.get('/', getHistory);

// GET /api/history/trend - 获取趋势报告
router.get('/trend', getTrendReport);

// GET /api/history/all - 获取所有历史记录
router.get('/all', getAllRecords);

// DELETE /api/history/clear - 清除历史记录
router.delete('/clear', clearHistory);

// POST /api/history/record - 记录当前进度
router.post('/record', recordProgress);

export default router;