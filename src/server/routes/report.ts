// 报告生成路由

import { Router } from 'express';
import {
  getGapReport,
  getGapSummary,
} from '../controllers/reportController';

const router = Router();

// GET /api/report - 生成并返回未达标项清单
router.get('/', getGapReport);

// GET /api/report/summary - 获取差距报告摘要
router.get('/summary', getGapSummary);

export default router;