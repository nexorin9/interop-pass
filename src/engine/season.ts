import {
  SeasonState,
  LevelGate,
  GradeLevel,
  IndicatorItem,
} from '../shared/types';
import { GradeCalculator } from './calculator';

export class SeasonMachine {
  private gates: LevelGate[];
  private calculator: GradeCalculator;
  private currentIndicators: IndicatorItem[];

  constructor(indicators: IndicatorItem[], gradeCalculator: GradeCalculator) {
    this.currentIndicators = indicators;
    this.calculator = gradeCalculator;
    this.gates = this.initializeGates();
  }

  private initializeGates(): LevelGate[] {
    return [
      {
        gateId: 'gate_1',
        gateName: '一级',
        requiredGrade: '一级',
        requiredScore: 20,
        unlocked: false,
        progressToUnlock: 0,
      },
      {
        gateId: 'gate_2',
        gateName: '二级',
        requiredGrade: '二级',
        requiredScore: 40,
        unlocked: false,
        progressToUnlock: 0,
      },
      {
        gateId: 'gate_3',
        gateName: '三级',
        requiredGrade: '三级',
        requiredScore: 60,
        unlocked: false,
        progressToUnlock: 0,
      },
      {
        gateId: 'gate_4',
        gateName: '四级乙等',
        requiredGrade: '四级乙等',
        requiredScore: 75,
        unlocked: false,
        progressToUnlock: 0,
      },
      {
        gateId: 'gate_5',
        gateName: '四级甲等',
        requiredGrade: '四级甲等',
        requiredScore: 80,
        unlocked: false,
        progressToUnlock: 0,
      },
      {
        gateId: 'gate_6',
        gateName: '五级',
        requiredGrade: '五级',
        requiredScore: 90,
        unlocked: false,
        progressToUnlock: 0,
      },
    ];
  }

  public updateIndicators(indicators: IndicatorItem[]): void {
    this.currentIndicators = indicators;
    this.recalculateGates();
  }

  private recalculateGates(): void {
    const overallScore = this.calculator.calculateOverallScore();
    const currentGradeLevel = this.calculator.calculateGradeLevel();
    const currentLevelName = currentGradeLevel.name;

    const levelOrder = ['一级', '二级', '三级', '四级乙等', '四级甲等', '五级'];
    const currentLevelIndex = levelOrder.indexOf(currentLevelName);

    this.gates = this.gates.map((gate, index) => {
      const isUnlocked = index <= currentLevelIndex;
      const scoreToNext = index === currentLevelIndex
        ? gate.requiredScore - overallScore
        : 0;

      return {
        ...gate,
        unlocked: isUnlocked,
        progressToUnlock: isUnlocked ? 100 : Math.max(0, scoreToNext),
      };
    });
  }

  public getUnlockedGates(): LevelGate[] {
    this.recalculateGates();
    return this.gates.filter((gate) => gate.unlocked);
  }

  public getNextGate(): LevelGate | null {
    this.recalculateGates();
    const nextGate = this.gates.find((gate) => !gate.unlocked);
    return nextGate || null;
  }

  public calculateGateProgress(): number {
    this.recalculateGates();
    const overallScore = this.calculator.calculateOverallScore();
    const nextGate = this.getNextGate();

    if (!nextGate) {
      return 100;
    }

    const prevGateIndex = this.gates.findIndex((g) => g.gateId === nextGate.gateId) - 1;
    const prevGateScore = prevGateIndex >= 0 ? this.gates[prevGateIndex].requiredScore : 0;
    const scoreRange = nextGate.requiredScore - prevGateScore;
    const currentProgress = overallScore - prevGateScore;

    if (scoreRange <= 0) return 100;
    return Math.min(100, Math.max(0, (currentProgress / scoreRange) * 100));
  }

  public getCurrentSeasonState(): SeasonState {
    this.recalculateGates();
    const overallScore = this.calculator.calculateOverallScore();
    const currentGradeLevel = this.calculator.calculateGradeLevel();
    const gaps = this.calculator.calculateGaps();
    const progress = this.calculator.calculateProgress();

    const unlockedLevels: GradeLevel[] = this.getUnlockedGates().map((g) => ({
      name: g.gateName,
      level: this.gates.findIndex((gate) => gate.gateId === g.gateId) + 1,
      requiredIndicators: [],
      minScore: g.requiredScore,
      dimensions: [],
    }));

    return {
      currentLevel: currentGradeLevel,
      unlockedLevels: unlockedLevels,
      progressPercent: progress.percent,
      gaps: gaps,
      lastUpdated: new Date().toISOString(),
      seasonId: 'season_1',
    };
  }

  public getAllGates(): LevelGate[] {
    this.recalculateGates();
    return [...this.gates];
  }

  public getGateById(gateId: string): LevelGate | undefined {
    return this.gates.find((g) => g.gateId === gateId);
  }

  public getGateByName(gateName: string): LevelGate | undefined {
    return this.gates.find((g) => g.gateName === gateName);
  }

  public getProgressToGate(gateId: string): number {
    this.recalculateGates();
    const gate = this.getGateById(gateId);
    if (!gate) return 0;

    const overallScore = this.calculator.calculateOverallScore();
    if (gate.unlocked) return 100;

    const progress = ((overallScore / gate.requiredScore) * 100);
    return Math.min(100, Math.max(0, progress));
  }
}