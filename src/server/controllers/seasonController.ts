// 季票状态控制器

import { Request, Response } from 'express';
import { SeasonMachine } from '../../engine/season';
import { GradeCalculator } from '../../engine/calculator';
import { IndicatorStore } from '../../engine/indicators';
import { HistoryTracker } from '../../engine/history';
import { dataStore } from '../storage';
import { ProgressRecord } from '../../shared/types';

const indicatorStore = new IndicatorStore();
indicatorStore.loadBuiltIn();
// 尝试从持久化层加载已保存的指标数据
const savedIndicators = dataStore.loadIndicators();
if (savedIndicators.length > 0) {
  savedIndicators.forEach((ind) => indicatorStore.add(ind));
}
const gradeCalculator = new GradeCalculator(indicatorStore.getAll());
const historyTracker = new HistoryTracker('data');
const seasonMachine = new SeasonMachine(indicatorStore.getAll(), gradeCalculator);

export const getSeasonState = (req: Request, res: Response): void => {
  const state = seasonMachine.getCurrentSeasonState();
  res.json({ success: true, data: state });
};

export const recordSeasonState = (req: Request, res: Response): void => {
  const state = seasonMachine.getCurrentSeasonState();
  historyTracker.recordProgress(state);

  // 同时使用存储层记录历史
  const record: ProgressRecord = {
    date: new Date().toISOString(),
    indicators: indicatorStore.getAll(),
    overallScore: state.progressPercent,
    dimensionScores: gradeCalculator.getDimensionScores(),
  };
  dataStore.appendHistory(record);

  res.json({ success: true, message: 'Progress recorded' });
};

export const getGates = (req: Request, res: Response): void => {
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
};

export const getProgress = (req: Request, res: Response): void => {
  const progress = gradeCalculator.calculateProgress();
  res.json({ success: true, data: progress });
};

export const refreshCalculators = (req: Request, res: Response): void => {
  gradeCalculator.updateIndicators(indicatorStore.getAll());
  seasonMachine.updateIndicators(indicatorStore.getAll());
  res.json({ success: true, message: 'Calculators refreshed' });
};