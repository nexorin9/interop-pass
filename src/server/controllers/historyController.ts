// 历史记录控制器

import { Request, Response } from 'express';
import { HistoryTracker } from '../../engine/history';
import { dataStore } from '../storage';
import { ProgressRecord } from '../../shared/types';

const historyTracker = new HistoryTracker('data');

export const getHistory = (req: Request, res: Response): void => {
  const days = parseInt(req.query.days as string) || 30;
  const history = historyTracker.getHistory(days);
  res.json({
    success: true,
    data: history,
    total: history.length,
  });
};

export const getTrendReport = (req: Request, res: Response): void => {
  const days = parseInt(req.query.days as string) || 30;
  const report = historyTracker.generateTrendReport(days);
  res.json({ success: true, data: report });
};

export const getAllRecords = (req: Request, res: Response): void => {
  const records = historyTracker.getAllRecords();
  res.json({
    success: true,
    data: records,
    total: records.length,
  });
};

export const clearHistory = (req: Request, res: Response): void => {
  historyTracker.clearHistory();
  // 同时清除存储层的历史记录
  dataStore.clearHistory();
  res.json({ success: true, message: 'History cleared' });
};

export const recordProgress = (req: Request, res: Response): void => {
  const { indicators, overallScore, dimensionScores } = req.body;

  const record: ProgressRecord = {
    date: new Date().toISOString(),
    indicators,
    overallScore,
    dimensionScores,
  };

  // 同时使用 HistoryTracker 和 storage 层记录
  historyTracker.recordProgressWithIndicators(
    indicators || [],
    overallScore || 0,
    dimensionScores || {}
  );
  dataStore.appendHistory(record);

  res.json({ success: true, message: 'Progress recorded', record });
};