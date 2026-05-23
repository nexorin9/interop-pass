// 指标控制器

import { Request, Response } from 'express';
import { IndicatorStore } from '../../engine/indicators';
import { IndicatorItem } from '../../shared/types';
import { dataStore } from '../storage';

const indicatorStore = new IndicatorStore();
indicatorStore.loadBuiltIn();

// 从持久化层加载已保存的指标数据（如果存在）
const savedIndicators = dataStore.loadIndicators();
if (savedIndicators.length > 0) {
  savedIndicators.forEach((ind) => indicatorStore.add(ind));
}

export const listIndicators = (req: Request, res: Response): void => {
  const indicators = indicatorStore.getAll();
  res.json({
    success: true,
    data: indicators,
    total: indicators.length,
  });
};

export const getIndicator = (req: Request, res: Response): void => {
  const { id } = req.params;
  const indicator = indicatorStore.findById(id);

  if (!indicator) {
    res.status(404).json({ success: false, error: 'Indicator not found' });
    return;
  }

  res.json({ success: true, data: indicator });
};

export const updateIndicator = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { currentScore, status } = req.body;

  const indicator = indicatorStore.findById(id);
  if (!indicator) {
    res.status(404).json({ success: false, error: 'Indicator not found' });
    return;
  }

  const updates: Partial<IndicatorItem> = {};
  if (currentScore !== undefined) updates.currentScore = currentScore;
  if (status !== undefined) {
    const validStatuses: IndicatorItem['status'][] = ['not_started', 'in_progress', 'achieved', 'exceeded'];
    if (validStatuses.includes(status as IndicatorItem['status'])) {
      updates.status = status as IndicatorItem['status'];
    }
  }

  const success = indicatorStore.update(id, updates);
  if (success) {
    // 持久化更新后的数据
    dataStore.saveIndicators(indicatorStore.getAll());
    res.json({ success: true, indicator: indicatorStore.findById(id) });
  } else {
    res.status(500).json({ success: false, error: 'Update failed' });
  }
};

export const importIndicators = (req: Request, res: Response): void => {
  const { csvPath } = req.body;
  if (!csvPath) {
    res.status(400).json({ success: false, error: 'csvPath is required' });
    return;
  }

  const result = indicatorStore.importFromCSV(csvPath);
  // 持久化导入的数据
  dataStore.saveIndicators(indicatorStore.getAll());
  res.json({
    success: true,
    imported: result.imported,
    warnings: result.errors,
  });
};

export const getIndicatorsByDimension = (req: Request, res: Response): void => {
  const { dimension } = req.params;
  const indicators = indicatorStore.findByDimension(dimension as any);

  res.json({
    success: true,
    data: indicators,
    total: indicators.length,
  });
};

export const resetIndicators = (req: Request, res: Response): void => {
  indicatorStore.getAll().forEach((ind) => {
    indicatorStore.update(ind.id, { currentScore: 0, status: 'not_started' });
  });
  // 持久化重置后的数据
  dataStore.saveIndicators(indicatorStore.getAll());
  res.json({ success: true, message: 'All indicators reset' });
};