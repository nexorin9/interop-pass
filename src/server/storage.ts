// 数据持久化层 - JSON 文件存储抽象

import * as fs from 'fs';
import * as path from 'path';
import {
  IndicatorItem,
  SeasonState,
  ProgressRecord,
  Season,
  Achievement,
  Backup,
} from '../shared/types';

/**
 * 数据存储类 - 统一管理所有 JSON 文件的读写
 */
export class DataStore {
  private dataDir: string;

  constructor(dataDir: string = 'data') {
    this.dataDir = dataDir;
    this.ensureDataDir();
  }

  /**
   * 确保 data 目录存在
   */
  private ensureDataDir(): void {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  /**
   * 获取文件路径
   */
  private getFilePath(filename: string): string {
    return path.join(this.dataDir, filename);
  }

  // ==================== 指标数据 ====================

  /**
   * 从 JSON 文件加载指标数据
   */
  loadIndicators(): IndicatorItem[] {
    const filePath = this.getFilePath('indicators.json');
    try {
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        if (Array.isArray(data)) {
          return data as IndicatorItem[];
        }
      }
    } catch (e) {
      console.error('Failed to load indicators from file:', e);
    }
    return [];
  }

  /**
   * 保存指标数据到 JSON 文件
   */
  saveIndicators(indicators: IndicatorItem[]): void {
    const filePath = this.getFilePath('indicators.json');
    try {
      fs.writeFileSync(filePath, JSON.stringify(indicators, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save indicators to file:', e);
      throw e;
    }
  }

  // ==================== 季票状态 ====================

  /**
   * 从 JSON 文件加载季票状态
   */
  loadSeasonState(): SeasonState | null {
    const filePath = this.getFilePath('season-state.json');
    try {
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        return data as SeasonState;
      }
    } catch (e) {
      console.error('Failed to load season state from file:', e);
    }
    return null;
  }

  /**
   * 保存季票状态到 JSON 文件
   */
  saveSeasonState(state: SeasonState): void {
    const filePath = this.getFilePath('season-state.json');
    try {
      fs.writeFileSync(filePath, JSON.stringify(state, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save season state to file:', e);
      throw e;
    }
  }

  // ==================== 历史记录 ====================

  /**
   * 从 JSONL 文件加载历史记录
   */
  loadHistory(): ProgressRecord[] {
    const filePath = this.getFilePath('history.jsonl');
    try {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const lines = content.split('\n').filter((line) => line.trim() !== '');

        const records = lines
          .map((line) => {
            try {
              return JSON.parse(line) as ProgressRecord;
            } catch {
              return null;
            }
          })
          .filter((r) => r !== null) as ProgressRecord[];

        return records;
      }
    } catch (e) {
      console.error('Failed to load history from file:', e);
    }
    return [];
  }

  /**
   * 追加历史记录到 JSONL 文件
   */
  appendHistory(record: ProgressRecord): void {
    const filePath = this.getFilePath('history.jsonl');
    try {
      const line = JSON.stringify(record) + '\n';
      fs.appendFileSync(filePath, line, 'utf-8');
    } catch (e) {
      console.error('Failed to append history to file:', e);
      throw e;
    }
  }

  /**
   * 清除历史记录
   */
  clearHistory(): void {
    const filePath = this.getFilePath('history.jsonl');
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      console.error('Failed to clear history file:', e);
    }
  }

  // ==================== 赛季管理 ====================

  /**
   * 加载所有赛季列表
   */
  loadSeasons(): Season[] {
    const filePath = this.getFilePath('seasons.json');
    try {
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        if (Array.isArray(data)) {
          return data as Season[];
        }
      }
    } catch (e) {
      console.error('Failed to load seasons from file:', e);
    }
    return [];
  }

  /**
   * 保存赛季列表
   */
  saveSeasons(seasons: Season[]): void {
    const filePath = this.getFilePath('seasons.json');
    try {
      fs.writeFileSync(filePath, JSON.stringify(seasons, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save seasons to file:', e);
      throw e;
    }
  }

  /**
   * 添加新赛季
   */
  addSeason(season: Season): void {
    const seasons = this.loadSeasons();
    seasons.push(season);
    this.saveSeasons(seasons);
  }

  // ==================== 成就系统 ====================

  /**
   * 加载已解锁成就
   */
  loadAchievements(): Achievement[] {
    const filePath = this.getFilePath('achievements.json');
    try {
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        if (Array.isArray(data)) {
          return data as Achievement[];
        }
      }
    } catch (e) {
      console.error('Failed to load achievements from file:', e);
    }
    return [];
  }

  /**
   * 保存成就
   */
  saveAchievements(achievements: Achievement[]): void {
    const filePath = this.getFilePath('achievements.json');
    try {
      fs.writeFileSync(filePath, JSON.stringify(achievements, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save achievements to file:', e);
      throw e;
    }
  }

  // ==================== 备份管理 ====================

  /**
   * 获取所有备份文件列表
   */
  listBackups(): Backup[] {
    const backupDir = path.join(this.dataDir, 'backups');
    try {
      if (fs.existsSync(backupDir)) {
        const files = fs.readdirSync(backupDir);
        return files
          .filter((f) => f.endsWith('.zip'))
          .map((f) => {
            const filePath = path.join(backupDir, f);
            const stats = fs.statSync(filePath);
            return {
              id: f.replace('.zip', ''),
              filename: f,
              createdAt: stats.birthtime.toISOString(),
              size: stats.size,
            };
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    } catch (e) {
      console.error('Failed to list backups:', e);
    }
    return [];
  }

  /**
   * 创建备份
   */
  createBackup(): string {
    const backupDir = path.join(this.dataDir, 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupId = `backup-${timestamp}`;
    const backupFile = path.join(backupDir, `${backupId}.zip`);

    // 复制所有数据文件到备份
    const filesToBackup = [
      'indicators.json',
      'season-state.json',
      'history.jsonl',
      'seasons.json',
      'achievements.json',
    ];

    // 简单的备份实现 - 复制文件内容到备份目录
    const backupData: Record<string, string> = {};
    for (const file of filesToBackup) {
      const sourcePath = this.getFilePath(file);
      if (fs.existsSync(sourcePath)) {
        backupData[file] = fs.readFileSync(sourcePath, 'utf-8');
      }
    }

    // 写入备份JSON文件（代替ZIP）
    const backupManifest = path.join(backupDir, `${backupId}.json`);
    fs.writeFileSync(backupManifest, JSON.stringify(backupData, null, 2), 'utf-8');

    return backupId;
  }

  /**
   * 恢复备份
   */
  restoreBackup(backupId: string): void {
    const backupDir = path.join(this.dataDir, 'backups');
    const backupManifest = path.join(backupDir, `${backupId}.json`);

    if (!fs.existsSync(backupManifest)) {
      throw new Error(`Backup not found: ${backupId}`);
    }

    const backupData = JSON.parse(fs.readFileSync(backupManifest, 'utf-8'));

    for (const [filename, content] of Object.entries(backupData)) {
      const targetPath = this.getFilePath(filename);
      fs.writeFileSync(targetPath, content as string, 'utf-8');
    }
  }

  // ==================== 通知记录 ====================

  /**
   * 加载通知历史
   */
  loadNotifications(): import('../shared/types').Notification[] {
    const filePath = this.getFilePath('notifications.json');
    try {
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        if (Array.isArray(data)) {
          return data;
        }
      }
    } catch (e) {
      console.error('Failed to load notifications from file:', e);
    }
    return [];
  }

  /**
   * 保存通知历史
   */
  saveNotifications(notifications: import('../shared/types').Notification[]): void {
    const filePath = this.getFilePath('notifications.json');
    try {
      fs.writeFileSync(filePath, JSON.stringify(notifications, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save notifications to file:', e);
      throw e;
    }
  }
}

// 导出默认实例
export const dataStore = new DataStore('data');