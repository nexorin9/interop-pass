// 等级计算规则引擎

import { Dimension, IndicatorItem, GradeLevel, IndicatorGap, SeasonState, DimensionNames } from '../shared/types';

export class GradeCalculator {
  private indicators: IndicatorItem[] = [];

  // 等级定义（基于国家卫健委互联互通标准化成熟度测评方案）
  private static gradeLevels: GradeLevel[] = [
    {
      name: '一级',
      level: 1,
      requiredIndicators: [],
      minScore: 0,
      dimensions: [],
    },
    {
      name: '二级',
      level: 2,
      requiredIndicators: [],
      minScore: 30,
      dimensions: [],
    },
    {
      name: '三级',
      level: 3,
      requiredIndicators: [],
      minScore: 50,
      dimensions: [],
    },
    {
      name: '四级甲等',
      level: 4,
      requiredIndicators: [],
      minScore: 70,
      dimensions: [],
    },
    {
      name: '五级',
      level: 5,
      requiredIndicators: [],
      minScore: 85,
      dimensions: [],
    },
  ];

  constructor(indicators: IndicatorItem[] = []) {
    this.indicators = indicators;
  }

  /**
   * 更新指标数据
   */
  updateIndicators(indicators: IndicatorItem[]): void {
    this.indicators = indicators;
  }

  /**
   * 计算某维度的得分率
   */
  calculateDimensionScore(dimension: Dimension): number {
    const dimensionIndicators = this.indicators.filter((ind) => ind.dimension === dimension);
    if (dimensionIndicators.length === 0) return 0;

    const totalMaxScore = dimensionIndicators.reduce((sum, ind) => sum + ind.maxScore, 0);
    const totalCurrentScore = dimensionIndicators.reduce((sum, ind) => sum + ind.currentScore, 0);

    if (totalMaxScore === 0) return 0;
    return Math.round((totalCurrentScore / totalMaxScore) * 100 * 10) / 10;
  }

  /**
   * 计算整体得分（所有维度加权平均）
   */
  calculateOverallScore(): number {
    const dimensions = Object.values(Dimension);
    let totalScore = 0;
    let count = 0;

    for (const dim of dimensions) {
      const score = this.calculateDimensionScore(dim);
      if (score > 0) {
        totalScore += score;
        count++;
      }
    }

    return count > 0 ? Math.round((totalScore / count) * 10) / 10 : 0;
  }

  /**
   * 获取各维度得分
   */
  getDimensionScores(): Record<Dimension, number> {
    const result: Partial<Record<Dimension, number>> = {};
    for (const dim of Object.values(Dimension)) {
      result[dim] = this.calculateDimensionScore(dim);
    }
    return result as Record<Dimension, number>;
  }

  /**
   * 计算最高可达成等级
   */
  calculateGradeLevel(): GradeLevel {
    const overallScore = this.calculateOverallScore();

    // 从高等级往低等级遍历，找到第一个满足条件的
    const sortedGrades = [...GradeCalculator.gradeLevels].sort((a, b) => b.level - a.level);

    for (const grade of sortedGrades) {
      if (overallScore >= grade.minScore) {
        return grade;
      }
    }

    return GradeCalculator.gradeLevels[0]; // 返回一级
  }

  /**
   * 计算差距分析
   */
  calculateGaps(): IndicatorGap[] {
    const gaps: IndicatorGap[] = [];

    for (const indicator of this.indicators) {
      if (indicator.currentScore < indicator.maxScore) {
        const gap = indicator.maxScore - indicator.currentScore;

        // 生成建议行动
        let suggestedAction = '';
        if (gap >= 30) {
          suggestedAction = `【紧急】需要优先处理：${indicator.name}。差距${gap}分，建议立即制定整改方案。`;
        } else if (gap >= 15) {
          suggestedAction = `需要关注：${indicator.name}。差距${gap}分，建议本周内完成整改。`;
        } else {
          suggestedAction = `持续改进：${indicator.name}。差距${gap}分，可在下次评审前完成。`;
        }

        gaps.push({
          indicatorId: indicator.id,
          indicatorName: indicator.name,
          dimension: indicator.dimension,
          currentScore: indicator.currentScore,
          requiredScore: indicator.maxScore,
          gap,
          suggestedAction,
        });
      }
    }

    // 按差距大小排序
    return gaps.sort((a, b) => b.gap - a.gap);
  }

  /**
   * 计算季票进度
   */
  calculateProgress(): { percent: number; currentLevel: string; nextLevel: string; scoreToNext: number } {
    const overallScore = this.calculateOverallScore();
    const currentGrade = this.calculateGradeLevel();

    // 计算进度百分比（以100分为满分）
    const percent = overallScore;

    // 找到下一等级
    const sortedGrades = [...GradeCalculator.gradeLevels].sort((a, b) => a.level - b.level);
    const currentIndex = sortedGrades.findIndex((g) => g.name === currentGrade.name);
    const nextGrade = currentIndex < sortedGrades.length - 1 ? sortedGrades[currentIndex + 1] : null;

    // 计算距下一等级还需要的分数
    let scoreToNext = 0;
    if (nextGrade) {
      scoreToNext = Math.max(0, nextGrade.minScore - overallScore);
    }

    return {
      percent,
      currentLevel: currentGrade.name,
      nextLevel: nextGrade ? nextGrade.name : '已达成最高等级',
      scoreToNext,
    };
  }

  /**
   * 生成差距报告摘要
   */
  generateGapSummary(): string {
    const gaps = this.calculateGaps();
    const urgentGaps = gaps.filter((g) => g.gap >= 20);
    const moderateGaps = gaps.filter((g) => g.gap >= 10 && g.gap < 20);
    const minorGaps = gaps.filter((g) => g.gap < 10);

    let summary = `当前整体得分：${this.calculateOverallScore()}分。\n`;
    summary += `最高可达成等级：${this.calculateGradeLevel().name}。\n\n`;

    if (urgentGaps.length > 0) {
      summary += `【紧急】${urgentGaps.length}项指标差距≥20分，需要优先整改。\n`;
    }
    if (moderateGaps.length > 0) {
      summary += `【关注】${moderateGaps.length}项指标差距10-20分，需尽快处理。\n`;
    }
    if (minorGaps.length > 0) {
      summary += `【持续改进】${minorGaps.length}项指标差距<10分，可逐步完善。\n`;
    }

    return summary;
  }
}