import React from 'react';
import { SeasonState, GradeLevel, Dimension, DimensionNames } from '../../shared/types';

interface SeasonPassProgressProps {
  seasonState: SeasonState;
}

const SeasonPassProgress: React.FC<SeasonPassProgressProps> = ({ seasonState }) => {
  const currentLevel = seasonState.currentLevel;
  const progressPercent = seasonState.progressPercent;

  // 等级徽章颜色映射
  const getGradeBadgeColor = (level: number): string => {
    const colors: Record<number, string> = {
      5: '#FFD700', // 四级甲等 - 金色
      4: '#C0C0C0', // 四级乙等 - 银色
      3: '#CD7F32', // 三级 - 铜色
      2: '#4682B4', // 二级 - 钢蓝色
      1: '#808080', // 一级 - 灰色
    };
    return colors[level] || '#808080';
  };

  // 等级名称
  const getGradeName = (level: number): string => {
    const names: Record<number, string> = {
      5: '四级甲等',
      4: '四级乙等',
      3: '三级',
      2: '二级',
      1: '一级',
    };
    return names[level] || `等级${level}`;
  };

  return (
    <div className="season-pass-progress" style={styles.container}>
      {/* 等级徽章 */}
      <div style={styles.badgeContainer}>
        <div
          className="grade-badge"
          style={{
            ...styles.badge,
            backgroundColor: currentLevel ? getGradeBadgeColor(currentLevel.level) : '#808080',
          }}
        >
          <span style={styles.badgeText}>
            {currentLevel ? getGradeName(currentLevel.level) : '未评级'}
          </span>
        </div>
      </div>

      {/* 整体得分 */}
      <div style={styles.scoreContainer}>
        <div className="score-label" style={styles.scoreLabel}>
          当前得分
        </div>
        <div className="score-value" style={styles.scoreValue}>
          {progressPercent.toFixed(1)}
          <span style={styles.scoreUnit}>分</span>
        </div>
      </div>

      {/* 进度条 */}
      <div style={styles.progressContainer}>
        <div style={styles.progressBar}>
          <div
            className="progress-fill"
            style={{
              ...styles.progressFill,
              width: `${Math.min(progressPercent, 100)}%`,
              backgroundColor: currentLevel ? getGradeBadgeColor(currentLevel.level) : '#4CAF50',
            }}
          />
        </div>
        <div style={styles.progressLabels}>
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>

      {/* 季票信息 */}
      <div style={styles.infoContainer}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>已解锁关卡</span>
          <span style={styles.infoValue}>{seasonState.unlockedLevels.length}</span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>差距项</span>
          <span style={styles.infoValue}>{seasonState.gaps.length}</span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>最近更新</span>
          <span style={styles.infoValue}>
            {new Date(seasonState.lastUpdated).toLocaleDateString('zh-CN')}
          </span>
        </div>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '20px',
    backgroundColor: '#1a1a2e',
    borderRadius: '12px',
    color: '#fff',
    fontFamily: "'Microsoft YaHei', 'PingFang SC', sans-serif",
  },
  badgeContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '16px',
  },
  badge: {
    padding: '8px 24px',
    borderRadius: '20px',
    fontSize: '18px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  badgeText: {
    color: '#fff',
    textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
  },
  scoreContainer: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  scoreLabel: {
    fontSize: '14px',
    color: '#aaa',
    marginBottom: '4px',
  },
  scoreValue: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#fff',
  },
  scoreUnit: {
    fontSize: '20px',
    marginLeft: '4px',
  },
  progressContainer: {
    marginBottom: '20px',
  },
  progressBar: {
    height: '12px',
    backgroundColor: '#333',
    borderRadius: '6px',
    overflow: 'hidden',
    marginBottom: '4px',
  },
  progressFill: {
    height: '100%',
    borderRadius: '6px',
    transition: 'width 0.5s ease',
  },
  progressLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: '#888',
  },
  infoContainer: {
    display: 'flex',
    justifyContent: 'space-around',
    paddingTop: '16px',
    borderTop: '1px solid #333',
  },
  infoItem: {
    textAlign: 'center',
  },
  infoLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#888',
    marginBottom: '4px',
  },
  infoValue: {
    display: 'block',
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#fff',
  },
};

export default SeasonPassProgress;