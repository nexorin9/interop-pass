// 指标路由

import { Router } from 'express';
import {
  listIndicators,
  getIndicator,
  updateIndicator,
  importIndicators,
  getIndicatorsByDimension,
  resetIndicators,
} from '../controllers/indicatorController';

const router = Router();

// GET /api/indicators - 返回所有指标项
router.get('/', listIndicators);

// GET /api/indicators/dimension/:dimension - 按维度获取指标
router.get('/dimension/:dimension', getIndicatorsByDimension);

// GET /api/indicators/:id - 获取单个指标
router.get('/:id', getIndicator);

// PUT /api/indicators/:id - 更新单个指标状态
router.put('/:id', updateIndicator);

// POST /api/indicators/import - 从 CSV 导入指标数据
router.post('/import', importIndicators);

// POST /api/indicators/reset - 重置所有指标
router.post('/reset', resetIndicators);

export default router;