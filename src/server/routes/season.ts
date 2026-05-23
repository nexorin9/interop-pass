// 季票状态路由

import { Router } from 'express';
import {
  getSeasonState,
  recordSeasonState,
  getGates,
  getProgress,
  refreshCalculators,
} from '../controllers/seasonController';

const router = Router();

// GET /api/season-state - 返回当前季票状态
router.get('/', getSeasonState);

// POST /api/season-state/record - 记录当前状态到历史
router.post('/record', recordSeasonState);

// GET /api/season-state/progress - 获取季票进度
router.get('/progress', getProgress);

// POST /api/season-state/refresh - 刷新计算器
router.post('/refresh', refreshCalculators);

export default router;