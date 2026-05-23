// 共享类型定义 - 互联互通指标达成率季票进度系统

/**
 * 维度枚举 - 互联互通测评的五个维度
 */
export enum Dimension {
  // 基础设施建设
  Infrastructure = 'infrastructure',
  // 数据资源标准化
  DataResources = 'data_resources',
  // 应用效果
  ApplicationEffect = 'application_effect',
  // 互联网+医疗健康
  InternetHealth = 'internet_health',
  // 管理保障
  Management = 'management',
}

/**
 * 维度中文名称映射
 */
export const DimensionNames: Record<Dimension, string> = {
  [Dimension.Infrastructure]: '基础设施建设',
  [Dimension.DataResources]: '数据资源标准化',
  [Dimension.ApplicationEffect]: '应用效果',
  [Dimension.InternetHealth]: '互联网+医疗健康',
  [Dimension.Management]: '管理保障',
};

/**
 * 指标项接口
 */
export interface IndicatorItem {
  id: string;
  name: string;
  dimension: Dimension;
  mandatory: boolean;
  maxScore: number;
  currentScore: number;
  status: 'not_started' | 'in_progress' | 'achieved' | 'exceeded';
}

/**
 * 等级接口
 */
export interface GradeLevel {
  name: string;
  level: number; // 等级层级（1-5）
  requiredIndicators: string[]; // 必需指标ID列表
  minScore: number; // 最低得分要求
  dimensions: {
    dimension: Dimension;
    minScore: number;
  }[];
}

/**
 * 季票状态接口
 */
export interface SeasonState {
  currentLevel: GradeLevel | null;
  unlockedLevels: GradeLevel[];
  progressPercent: number;
  gaps: IndicatorGap[];
  lastUpdated: string;
  seasonId: string;
}

/**
 * 指标差距接口
 */
export interface IndicatorGap {
  indicatorId: string;
  indicatorName: string;
  dimension: Dimension;
  currentScore: number;
  requiredScore: number;
  gap: number;
  suggestedAction: string;
}

/**
 * 进度记录接口 - 用于历史追踪
 */
export interface ProgressRecord {
  date: string;
  indicators: IndicatorItem[];
  overallScore: number;
  dimensionScores: Record<Dimension, number>;
}

/**
 * 关卡接口
 */
export interface LevelGate {
  gateId: string;
  gateName: string;
  requiredGrade: string;
  requiredScore: number;
  unlocked: boolean;
  progressToUnlock: number;
}

/**
 * 趋势数据接口
 */
export interface TrendData {
  dimension: Dimension;
  startScore: number;
  endScore: number;
  slope: number; // 斜率（正/负）
  trend: 'rising' | 'falling' | 'stable';
}

/**
 * 趋势报告接口
 */
export interface TrendReport {
  generatedAt: string;
  period: number; // 天数
  trends: TrendData[];
  summary: string;
}

/**
 * 应用配置接口
 */
export interface AppConfig {
  port: number;
  dataDir: string;
  logLevel: string;
}

/**
 * 差距报告接口
 */
export interface GapReport {
  generatedAt: string;
  totalGaps: number;
  urgentGaps: IndicatorGap[]; // 差距大于20分的
  moderateGaps: IndicatorGap[]; // 差距10-20分
  minorGaps: IndicatorGap[]; // 差距小于10分
  dimensionSummary: Record<Dimension, number>;
}

/**
 * 赛季接口
 */
export interface Season {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  state: SeasonState;
}

/**
 * 成就接口
 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  condition: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

/**
 * 角色接口
 */
export type Role = 'admin' | 'medical' | 'director';

/**
 * 用户接口
 */
export interface User {
  id: string;
  name: string;
  role: Role;
}

/**
 * 通知接口
 */
export interface Notification {
  id: string;
  type: 'wechat' | 'dingtalk';
  content: string;
  sentAt: string;
  status: 'pending' | 'sent' | 'failed';
}

/**
 * 备份接口
 */
export interface Backup {
  id: string;
  filename: string;
  createdAt: string;
  size: number;
}