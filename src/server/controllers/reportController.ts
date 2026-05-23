// 报告生成控制器

import { Request, Response } from 'express';
import { GradeCalculator } from '../../engine/calculator';
import { IndicatorStore } from '../../engine/indicators';

const indicatorStore = new IndicatorStore();
indicatorStore.loadBuiltIn();
const gradeCalculator = new GradeCalculator(indicatorStore.getAll());

export const getGapReport = (req: Request, res: Response): void => {
  const gaps = gradeCalculator.calculateGaps();
  const overallScore = gradeCalculator.calculateOverallScore();
  const currentGrade = gradeCalculator.calculateGradeLevel();
  const dimensionScores = gradeCalculator.getDimensionScores();

  // 按紧急程度分类
  const urgentGaps = gaps.filter((g) => g.gap >= 20);
  const moderateGaps = gaps.filter((g) => g.gap >= 10 && g.gap < 20);
  const minorGaps = gaps.filter((g) => g.gap < 10);

  // 按维度统计
  const dimensionSummary: Record<string, number> = {};
  for (const dim of Object.keys(dimensionScores)) {
    dimensionSummary[dim] = gaps.filter((g) => g.dimension === dim).length;
  }

  res.json({
    success: true,
    data: {
      generatedAt: new Date().toISOString(),
      overallScore,
      currentGrade: currentGrade.name,
      totalGaps: gaps.length,
      urgentGaps,
      moderateGaps,
      minorGaps,
      dimensionSummary,
      dimensionScores,
    },
  });
};

export const getGapSummary = (req: Request, res: Response): void => {
  const summary = gradeCalculator.generateGapSummary();
  res.json({ success: true, data: { summary } });
};