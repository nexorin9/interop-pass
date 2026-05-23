import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from 'recharts';
import { Dimension, DimensionNames } from '../../shared/types';

interface DimensionRadarProps {
  scores: Record<Dimension, number>;
  historicalScores?: Record<Dimension, number>[];
  showTrend?: boolean;
}

const DimensionRadar: React.FC<DimensionRadarProps> = ({
  scores,
  historicalScores = [],
  showTrend = false,
}) => {
  // 转换数据为雷达图格式
  const chartData = Object.values(Dimension).map((dim) => ({
    dimension: dim,
    dimensionName: DimensionNames[dim],
    score: scores[dim] || 0,
    fullMark: 100,
    // 如果有历史数据，计算平均值作为对比
    ...(historicalScores.length > 0 && {
      historicalAvg:
        historicalScores.reduce((sum, record) => sum + (record[dim] || 0), 0) /
        historicalScores.length,
    }),
  }));

  // 自定义 tooltip
  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: Array<{ name: string; value: number; color: string }>;
  }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div style={styles.tooltip}>
          <p style={styles.tooltipName}>{data.name}</p>
          <p style={styles.tooltipValue}>得分: {data.value.toFixed(1)}</p>
          <p style={styles.tooltipGap}>距满分差距: {(100 - data.value).toFixed(1)}</p>
        </div>
      );
    }
    return null;
  };

  // 维度颜色映射
  const getDimensionColor = (dim: Dimension): string => {
    const colors: Record<Dimension, string> = {
      [Dimension.Infrastructure]: '#8884d8',
      [Dimension.DataResources]: '#82ca9d',
      [Dimension.ApplicationEffect]: '#ffc658',
      [Dimension.InternetHealth]: '#ff7300',
      [Dimension.Management]: '#00bcd4',
    };
    return colors[dim] || '#8884d8';
  };

  return (
    <div style={styles.container}>
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
          <PolarGrid stroke="#333" />
          <PolarAngleAxis
            dataKey="dimensionName"
            tick={{ fill: '#aaa', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#666', fontSize: 10 }}
          />
          {/* 当前得分雷达 */}
          <Radar
            name="当前得分"
            dataKey="score"
            stroke="#4caf50"
            fill="#4caf50"
            fillOpacity={0.4}
            strokeWidth={2}
          />
          {/* 历史平均得分对比（可选） */}
          {historicalScores.length > 0 && (
            <Radar
              name="历史平均"
              dataKey="historicalAvg"
              stroke="#666"
              fill="#666"
              fillOpacity={0.1}
              strokeWidth={1}
              strokeDasharray="5 5"
            />
          )}
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            height={36}
            formatter={(value) => <span style={styles.legendText}>{value}</span>}
          />
        </RadarChart>
      </ResponsiveContainer>

      {/* 维度得分详情列表 */}
      <div style={styles.dimensionList}>
        {Object.values(Dimension).map((dim) => (
          <div key={dim} style={styles.dimensionItem}>
            <span
              style={{
                ...styles.dimensionDot,
                backgroundColor: getDimensionColor(dim),
              }}
            />
            <span style={styles.dimensionName}>{DimensionNames[dim]}</span>
            <span style={styles.dimensionScore}>{scores[dim]?.toFixed(1) || '0.0'}</span>
            <span style={styles.dimensionMax}>/ 100</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '16px',
    backgroundColor: '#1a1a2e',
    borderRadius: '12px',
    color: '#fff',
    fontFamily: "'Microsoft YaHei', 'PingFang SC', sans-serif",
  },
  tooltip: {
    backgroundColor: 'rgba(26, 26, 46, 0.95)',
    border: '1px solid #444',
    borderRadius: '8px',
    padding: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  tooltipName: {
    margin: '0 0 8px 0',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#fff',
  },
  tooltipValue: {
    margin: '0 0 4px 0',
    fontSize: '13px',
    color: '#4caf50',
  },
  tooltipGap: {
    margin: '0',
    fontSize: '12px',
    color: '#888',
  },
  legendText: {
    color: '#aaa',
    fontSize: '12px',
  },
  dimensionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid #333',
  },
  dimensionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  dimensionDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  dimensionName: {
    flex: 1,
    fontSize: '13px',
    color: '#ccc',
  },
  dimensionScore: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#4caf50',
  },
  dimensionMax: {
    fontSize: '12px',
    color: '#666',
  },
};

export default DimensionRadar;