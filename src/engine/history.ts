// 历史趋势追踪与记录

import { ProgressRecord, Dimension, SeasonState, TrendData, TrendReport, DimensionNames } from '../shared/types';
import * as fs from 'fs';
import * as path from 'path';

export class HistoryTracker {
  private dataDir: string;
  private historyFile: string;
  private records: ProgressRecord[] = [];

  constructor(dataDir: string = 'data') {
    this.dataDir = dataDir;
    this.historyFile = path.join(this.dataDir, 'history.jsonl');
    this.loadHistory();
  }

  /**
   * 加载历史记录
   */
  loadHistory(): void {
    try {
      if (fs.existsSync(this.historyFile)) {
        const content = fs.readFileSync(this.historyFile, 'utf-8');
        const lines = content.split('\n').filter((line) => line.trim() !== '');

        this.records = lines.map((line) => {
          try {
            return JSON.parse(line) as ProgressRecord;
          } catch {
            return null;
          }
        }).filter((r) => r !== null) as ProgressRecord[];
      }
    } catch (e) {
      console.error('Failed to load history:', e);
      this.records = [];
    }
  }

  /**
   * 保存历史记录
   */
  private saveHistory(): void {
    try {
      // 确保目录存在
      const dir = path.dirname(this.historyFile);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // 写入JSONL文件
      const content = this.records.map((r) => JSON.stringify(r)).join('\n');
      fs.writeFileSync(this.historyFile, content, 'utf-8');
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }

  /**
   * 记录当前状态
   */
  recordProgress(state: SeasonState): void {
    const record: ProgressRecord = {
      date: new Date().toISOString(),
      indicators: [], // 从state恢复时不需要存储完整indicators
      overallScore: state.progressPercent,
      dimensionScores: {} as Record<Dimension, number>,
    };

    this.records.push(record);
    this.saveHistory();
  }

  /**
   * 记录带指标的进度
   */
  recordProgressWithIndicators(
    indicators: { id: string; dimension: Dimension; currentScore: number; maxScore: number }[],
    overallScore: number,
    dimensionScores: Record<Dimension, number>
  ): void {
    const record: ProgressRecord = {
      date: new Date().toISOString(),
      indicators: indicators as any,
      overallScore,
      dimensionScores,
    };

    this.records.push(record);
    this.saveHistory();
  }

  /**
   * 获取最近N天的记录
   */
  getHistory(days: number): ProgressRecord[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return this.records.filter((record) => {
      const recordDate = new Date(record.date);
      return recordDate >= cutoffDate;
    });
  }

  /**
   * 计算某维度的趋势
   */
  calculateTrend(dimension: Dimension): TrendData {
    const dimensionRecords = this.records
      .filter((r) => r.dimensionScores && r.dimensionScores[dimension] !== undefined)
      .map((r) => ({
        date: r.date,
        score: r.dimensionScores[dimension],
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (dimensionRecords.length < 2) {
      return {
        dimension,
        startScore: 0,
        endScore: 0,
        slope: 0,
        trend: 'stable' as const,
      };
    }

    const startScore = dimensionRecords[0].score;
    const endScore = dimensionRecords[dimensionRecords.length - 1].score;

    // 计算斜率（线性回归简化版）
    const n = dimensionRecords.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = dimensionRecords.reduce((sum, r) => sum + r.score, 0);
    const sumXY = dimensionRecords.reduce((sum, r, i) => sum + i * r.score, 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;

    const slope = n > 1 ? (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX) : 0;

    let trend: 'rising' | 'falling' | 'stable';
    if (slope > 0.5) {
      trend = 'rising';
    } else if (slope < -0.5) {
      trend = 'falling';
    } else {
      trend = 'stable';
    }

    return {
      dimension,
      startScore,
      endScore,
      slope: Math.round(slope * 100) / 100,
      trend,
    };
  }

  /**
   * 生成趋势报告
   */
  generateTrendReport(days: number = 30): TrendReport {
    const history = this.getHistory(days);
    const trends: TrendData[] = [];

    // 计算每个维度的趋势
    for (const dim of Object.values(Dimension)) {
      trends.push(this.calculateTrend(dim));
    }

    // 生成摘要
    let summary = `近${days}天趋势分析：\n`;
    const risingTrends = trends.filter((t) => t.trend === 'rising');
    const fallingTrends = trends.filter((t) => t.trend === 'falling');

    if (risingTrends.length > 0) {
      summary += `上升维度：${risingTrends.map((t) => DimensionNames[t.dimension]).join('、')}。\n`;
    }
    if (fallingTrends.length > 0) {
      summary += `下降维度：${fallingTrends.map((t) => DimensionNames[t.dimension]).join('、')}。需重点关注。\n`;
    }
    if (risingTrends.length === 0 && fallingTrends.length === 0) {
      summary += '各维度趋势总体稳定。';
    }

    return {
      generatedAt: new Date().toISOString(),
      period: days,
      trends,
      summary,
    };
  }

  /**
   * 获取所有历史记录
   */
  getAllRecords(): ProgressRecord[] {
    return [...this.records];
  }

  /**
   * 清除历史记录
   */
  clearHistory(): void {
    this.records = [];
    if (fs.existsSync(this.historyFile)) {
      fs.unlinkSync(this.historyFile);
    }
  }
}