// 差距分析清单组件 - 显示所有未达标项

import React, { useState, useMemo } from 'react';
import { Dimension, DimensionNames, IndicatorGap } from '../../shared/types';

interface GapListProps {
  gaps: IndicatorGap[];
  dimensionScores?: Record<Dimension, number>;
}

type SortKey = 'gap' | 'dimension' | 'name';
type SortOrder = 'asc' | 'desc';

const GapList: React.FC<GapListProps> = ({ gaps, dimensionScores }) => {
  const [selectedDimension, setSelectedDimension] = useState<Dimension | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('gap');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [copied, setCopied] = useState(false);

  const pageSize = 20;

  // 筛选和排序
  const filteredGaps = useMemo(() => {
    let result = selectedDimension === 'all'
      ? [...gaps]
      : gaps.filter((g) => g.dimension === selectedDimension);

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case 'gap':
          comparison = a.gap - b.gap;
          break;
        case 'dimension':
          comparison = a.dimension.localeCompare(b.dimension);
          break;
        case 'name':
          comparison = a.indicatorName.localeCompare(b.indicatorName);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [gaps, selectedDimension, sortKey, sortOrder]);

  // 分页
  const paginatedGaps = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredGaps.slice(start, start + pageSize);
  }, [filteredGaps, currentPage]);

  const totalPages = Math.ceil(filteredGaps.length / pageSize);

  // 切换排序
  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  // 复制到剪贴板
  const copyToClipboard = () => {
    const text = filteredGaps
      .map((g) => `${g.indicatorName} | 当前: ${g.currentScore} | 达标: ${g.requiredScore} | 差距: ${g.gap} | 建议: ${g.suggestedAction}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 打印
  const handlePrint = () => {
    window.print();
  };

  // 建议行动文字颜色
  const getActionColor = (gap: number): string => {
    if (gap >= 20) return '#ff4d4f';
    if (gap >= 10) return '#faad14';
    return '#52c41a';
  };

  // 获取差距严重程度标记
  const getSeverityBadge = (gap: number): { label: string; color: string } => {
    if (gap >= 20) return { label: '紧急', color: '#ff4d4f' };
    if (gap >= 10) return { label: '中等', color: '#faad14' };
    return { label: '轻微', color: '#52c41a' };
  };

  return (
    <div style={styles.container}>
      {/* 工具栏 */}
      <div style={styles.toolbar}>
        {/* 维度筛选 */}
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>维度筛选：</label>
          <select
            style={styles.select}
            value={selectedDimension}
            onChange={(e) => {
              setSelectedDimension(e.target.value as Dimension | 'all');
              setCurrentPage(1);
            }}
          >
            <option value="all">全部维度</option>
            {Object.values(Dimension).map((dim) => (
              <option key={dim} value={dim}>
                {DimensionNames[dim]}
              </option>
            ))}
          </select>
        </div>

        {/* 操作按钮 */}
        <div style={styles.actions}>
          <button style={styles.actionBtn} onClick={copyToClipboard}>
            {copied ? '已复制!' : '复制到剪贴板'}
          </button>
          <button style={styles.actionBtn} onClick={handlePrint}>
            打印
          </button>
        </div>
      </div>

      {/* 统计信息 */}
      <div style={styles.stats}>
        <div style={styles.statItem}>
          <span style={styles.statLabel}>未达标项</span>
          <span style={styles.statValue}>{filteredGaps.length}</span>
        </div>
        {dimensionScores && Object.values(Dimension).map((dim) => (
          <div key={dim} style={styles.statItem}>
            <span style={styles.statLabel}>{DimensionNames[dim]}</span>
            <span style={{ ...styles.statValue, color: getActionColor(100 - (dimensionScores[dim] || 0)) }}>
              {(dimensionScores[dim] || 0).toFixed(1)}
            </span>
          </div>
        ))}
      </div>

      {/* 表格 */}
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeaderRow}>
              <th style={{ ...styles.th, ...styles.colName }}>
                <button style={styles.sortBtn} onClick={() => toggleSort('name')}>
                  指标名称 {sortKey === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                </button>
              </th>
              <th style={{ ...styles.th, ...styles.colDim }}>
                <button style={styles.sortBtn} onClick={() => toggleSort('dimension')}>
                  维度 {sortKey === 'dimension' && (sortOrder === 'asc' ? '↑' : '↓')}
                </button>
              </th>
              <th style={{ ...styles.th, ...styles.colScore }}>当前得分</th>
              <th style={{ ...styles.th, ...styles.colScore }}>达标线</th>
              <th style={{ ...styles.th, ...styles.colGap }}>
                <button style={styles.sortBtn} onClick={() => toggleSort('gap')}>
                  差距 {sortKey === 'gap' && (sortOrder === 'asc' ? '↑' : '↓')}
                </button>
              </th>
              <th style={{ ...styles.th, ...styles.colAction }}>建议行动</th>
            </tr>
          </thead>
          <tbody>
            {paginatedGaps.map((gap) => {
              const severity = getSeverityBadge(gap.gap);
              return (
                <tr key={gap.indicatorId} style={styles.tr}>
                  <td style={{ ...styles.td, ...styles.colName }}>{gap.indicatorName}</td>
                  <td style={{ ...styles.td, ...styles.colDim }}>
                    <span style={styles.dimensionBadge}>
                      {DimensionNames[gap.dimension]}
                    </span>
                  </td>
                  <td style={{ ...styles.td, ...styles.colScore }}>
                    <span style={styles.scoreValue}>{gap.currentScore.toFixed(1)}</span>
                  </td>
                  <td style={{ ...styles.td, ...styles.colScore }}>
                    <span style={styles.targetValue}>{gap.requiredScore.toFixed(1)}</span>
                  </td>
                  <td style={{ ...styles.td, ...styles.colGap }}>
                    <div style={styles.gapCell}>
                      <span style={{ ...styles.gapValue, color: getActionColor(gap.gap) }}>
                        -{gap.gap.toFixed(1)}
                      </span>
                      <span style={{ ...styles.severityBadge, backgroundColor: severity.color }}>
                        {severity.label}
                      </span>
                    </div>
                  </td>
                  <td style={{ ...styles.td, ...styles.colAction }}>
                    <span style={styles.actionText}>{gap.suggestedAction}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      {totalPages > 1 && (
        <div style={styles.pagination}>
          <button
            style={styles.pageBtn}
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            上一页
          </button>
          <span style={styles.pageInfo}>
            第 {currentPage} / {totalPages} 页，共 {filteredGaps.length} 条
          </span>
          <button
            style={styles.pageBtn}
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            下一页
          </button>
        </div>
      )}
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
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  filterLabel: {
    fontSize: '13px',
    color: '#aaa',
  },
  select: {
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid #333',
    backgroundColor: '#262640',
    color: '#fff',
    fontSize: '13px',
    cursor: 'pointer',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  actionBtn: {
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid #4caf50',
    backgroundColor: 'transparent',
    color: '#4caf50',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  stats: {
    display: 'flex',
    gap: '16px',
    marginBottom: '16px',
    padding: '12px',
    backgroundColor: '#262640',
    borderRadius: '8px',
    flexWrap: 'wrap',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: '60px',
  },
  statLabel: {
    fontSize: '11px',
    color: '#888',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#4caf50',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '700px',
  },
  tableHeaderRow: {
    backgroundColor: '#262640',
  },
  th: {
    padding: '12px 8px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#aaa',
    borderBottom: '1px solid #333',
  },
  colName: {
    minWidth: '180px',
  },
  colDim: {
    minWidth: '120px',
  },
  colScore: {
    width: '80px',
    textAlign: 'center',
  },
  colGap: {
    width: '100px',
    textAlign: 'center',
  },
  colAction: {
    minWidth: '200px',
  },
  sortBtn: {
    background: 'none',
    border: 'none',
    color: '#aaa',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    padding: '0',
  },
  tr: {
    borderBottom: '1px solid #262640',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '12px 8px',
    fontSize: '13px',
    color: '#ccc',
  },
  dimensionBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    backgroundColor: '#333',
    borderRadius: '4px',
    fontSize: '11px',
    color: '#aaa',
  },
  scoreValue: {
    color: '#888',
  },
  targetValue: {
    color: '#4caf50',
  },
  gapCell: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  gapValue: {
    fontSize: '14px',
    fontWeight: 'bold',
  },
  severityBadge: {
    fontSize: '10px',
    padding: '2px 6px',
    borderRadius: '3px',
    color: '#fff',
  },
  actionText: {
    fontSize: '12px',
    color: '#888',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '16px',
    marginTop: '16px',
  },
  pageBtn: {
    padding: '6px 16px',
    borderRadius: '6px',
    border: '1px solid #4caf50',
    backgroundColor: 'transparent',
    color: '#4caf50',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  pageInfo: {
    fontSize: '13px',
    color: '#888',
  },
};

export default GapList;