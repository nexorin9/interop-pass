// CLI 客户端 - 互联互通指标达成率季票进度系统

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import * as http from 'http';
import { parse } from 'csv-parse/sync';

// API 基础URL
const API_BASE = process.env.API_BASE || 'http://127.0.0.1:3001';

// CLI 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function colorize(color: keyof typeof colors, text: string): string {
  return `${colors[color]}${text}${colors.reset}`;
}

/**
 * 发送 HTTP 请求到 API
 */
async function apiRequest<T>(method: string, path: string, body?: object): Promise<T> {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          if (res.statusCode && res.statusCode >= 400) {
            const error = data || `HTTP ${res.statusCode}`;
            reject(new Error(error));
            return;
          }
          resolve(data ? JSON.parse(data) : ({} as T));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', (e) => reject(e));
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

/**
 * 列出所有指标
 */
async function listIndicators(): Promise<void> {
  try {
    const response = await apiRequest<{ success: boolean; data: any[]; total: number }>('GET', '/api/indicators');
    const indicators = response.data;

    console.log(colorize('cyan', '\n═══════════════════════════════════════════════════════'));
    console.log(colorize('bright', '  互联互通指标库'));
    console.log(colorize('cyan', '═══════════════════════════════════════════════════════'));

    // 按维度分组显示
    const byDimension: Record<string, any[]> = {};
    for (const ind of indicators) {
      if (!byDimension[ind.dimension]) {
        byDimension[ind.dimension] = [];
      }
      byDimension[ind.dimension].push(ind);
    }

    const dimensionNames: Record<string, string> = {
      infrastructure: '基础设施建设',
      data_resources: '数据资源标准化',
      application_effect: '应用效果',
      internet_health: '互联网+医疗健康',
      management: '管理保障',
    };

    for (const [dim, items] of Object.entries(byDimension)) {
      console.log(colorize('yellow', `\n▸ ${dimensionNames[dim] || dim} (${items.length}项)`));
      console.log('─'.repeat(60));
      for (const item of items) {
        const statusColor = item.status === 'achieved' ? 'green' : item.status === 'in_progress' ? 'yellow' : 'red';
        const statusText = (item.status === 'achieved' ? '已达标' : item.status === 'in_progress' ? '进行中' : item.status === 'exceeded' ? '已超标' : '未开始');
        const mandatoryMark = item.mandatory ? colorize('red', '★') : ' ';
        console.log(
          `  ${mandatoryMark} ${item.id}  ${item.name.padEnd(20)} ${colorize(statusColor, statusText.padEnd(6))} ${item.currentScore.toString().padStart(3)}/${item.maxScore}`
        );
      }
    }

    console.log(colorize('cyan', '\n═══════════════════════════════════════════════════════\n'));
  } catch (e) {
    console.error(colorize('red', `✗ 无法获取指标列表: ${(e as Error).message}`));
    console.error(colorize('dim', '  请确保 API 服务正在运行（npm run dev）'));
    process.exit(1);
  }
}

/**
 * 更新指标得分
 */
async function updateIndicator(id: string, score: number): Promise<void> {
  try {
    // 先获取当前指标
    const response = await apiRequest<{ success: boolean; data: any[]; total: number }>('GET', '/api/indicators');
    const indicators = response.data;
    const indicator = indicators.find((i: any) => i.id === id);

    if (!indicator) {
      console.error(colorize('red', `✗ 指标 ${id} 不存在`));
      process.exit(1);
    }

    // 计算新状态
    let status: string = 'not_started';
    if (score >= indicator.maxScore) {
      status = score > indicator.maxScore ? 'exceeded' : 'achieved';
    } else if (score > 0) {
      status = 'in_progress';
    }

    const result = await apiRequest<any>('PUT', `/api/indicators/${id}`, {
      currentScore: score,
      status,
    });

    console.log(colorize('green', `✓ 指标 ${id} 已更新`));
    console.log(`  名称: ${indicator.name}`);
    console.log(`  新得分: ${score}/${indicator.maxScore}`);
    console.log(`  状态: ${status}`);
  } catch (e) {
    console.error(colorize('red', `✗ 更新指标失败: ${(e as Error).message}`));
    process.exit(1);
  }
}

/**
 * 从 CSV 导入指标
 */
async function importCSV(csvPath: string): Promise<void> {
  try {
    if (!fs.existsSync(csvPath)) {
      console.error(colorize('red', `✗ CSV 文件不存在: ${csvPath}`));
      process.exit(1);
    }

    const content = fs.readFileSync(csvPath, 'utf-8');
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const result = await apiRequest<any>('POST', '/api/indicators/import', {
      csvContent: content,
    });

    console.log(colorize('green', `✓ 成功导入 ${result.imported || records.length} 条指标`));
    if (result.errors && result.errors.length > 0) {
      console.log(colorize('yellow', `  警告: ${result.errors.length} 条记录导入失败`));
      for (const err of result.errors.slice(0, 5)) {
        console.log(colorize('dim', `    - ${err}`));
      }
    }
  } catch (e) {
    console.error(colorize('red', `✗ 导入失败: ${(e as Error).message}`));
    process.exit(1);
  }
}

/**
 * 显示季票状态
 */
async function showSeasonState(): Promise<void> {
  try {
    const stateResponse = await apiRequest<{ success: boolean; data: any }>('GET', '/api/season-state');
    const state = stateResponse.data;
    const gatesResponse = await apiRequest<{ success: boolean; data: { gates: any[]; nextGate: any; gateProgress: number } }>('GET', '/api/gates');
    const gates = gatesResponse.data.gates;

    console.log(colorize('cyan', '\n╔═══════════════════════════════════════════════════════╗'));
    console.log(colorize('bright', '║          互联互通等级季票进度              ║'));
    console.log(colorize('cyan', '╠═══════════════════════════════════════════════════════╣'));

    // 当前等级
    const currentLevel = state.currentLevel?.name || '无';
    console.log(`║  当前等级: ${colorize('green', currentLevel.padEnd(20))}           ║`);

    // 进度条
    const progress = state.progressPercent || 0;
    const filled = Math.floor(progress / 5);
    const empty = 20 - filled;
    const progressBar = '█'.repeat(filled) + '░'.repeat(empty);
    console.log(`║  进度: [${progressBar}] ${progress.toFixed(1)}%          ║`);

    console.log(colorize('cyan', '╠═══════════════════════════════════════════════════════╣'));
    console.log(colorize('yellow', '║  关卡解锁状态:                              ║'));

    for (const gate of gates) {
      const status = gate.unlocked ? colorize('green', '✓') : colorize('red', '○');
      const progress = gate.progressToUnlock !== undefined ? `${gate.progressToUnlock.toFixed(0)}%` : '-';
      console.log(`║  ${status} ${gate.gateName.padEnd(16)} ${progress.padStart(5)}              ║`);
    }

    console.log(colorize('cyan', '╚═══════════════════════════════════════════════════════╝\n'));
  } catch (e) {
    console.error(colorize('red', `✗ 无法获取季票状态: ${(e as Error).message}`));
    console.error(colorize('dim', '  请确保 API 服务正在运行（npm run dev）'));
    process.exit(1);
  }
}

/**
 * 显示差距分析
 */
async function showGaps(): Promise<void> {
  try {
    const report = await apiRequest<any>('GET', '/api/report');

    console.log(colorize('cyan', '\n═══════════════════════════════════════════════════════'));
    console.log(colorize('bright', '  差距分析清单'));
    console.log(colorize('cyan', '═══════════════════════════════════════════════════════'));

    if (!report.gaps || report.gaps.length === 0) {
      console.log(colorize('green', '\n  ✓ 所有指标均已达标！\n'));
      return;
    }

    console.log(`\n  未达标项: ${colorize('red', report.gaps.length.toString())} 项\n`);

    // 按维度分组
    const dimensionNames: Record<string, string> = {
      infrastructure: '基础设施建设',
      data_resources: '数据资源标准化',
      application_effect: '应用效果',
      internet_health: '互联网+医疗健康',
      management: '管理保障',
    };

    const byDimension: Record<string, any[]> = {};
    for (const gap of report.gaps) {
      if (!byDimension[gap.dimension]) {
        byDimension[gap.dimension] = [];
      }
      byDimension[gap.dimension].push(gap);
    }

    for (const [dim, gaps] of Object.entries(byDimension)) {
      console.log(colorize('yellow', `\n▸ ${dimensionNames[dim] || dim} (${gaps.length}项未达标)`));
      console.log('─'.repeat(60));

      // 按差距排序
      gaps.sort((a: any, b: any) => b.gap - a.gap);

      for (const gap of gaps) {
        const gapStr = gap.gap.toString().padStart(3);
        const scoreStr = `${gap.currentScore}/${gap.requiredScore}`;
        const urgentMark = gap.gap > 20 ? colorize('red', '●') : gap.gap > 10 ? colorize('yellow', '○') : ' ';
        console.log(
          `  ${urgentMark} ${gap.indicatorId}  ${gap.indicatorName.substring(0, 16).padEnd(16)} ${colorize('red', gapStr + '分').padStart(6)}  ${scoreStr}`
        );
      }
    }

    // 统计
    const urgent = report.gaps.filter((g: any) => g.gap > 20).length;
    const moderate = report.gaps.filter((g: any) => g.gap > 10 && g.gap <= 20).length;
    const minor = report.gaps.filter((g: any) => g.gap <= 10).length;

    console.log(colorize('cyan', '\n═══════════════════════════════════════════════════════'));
    console.log(`  紧急 (>20分): ${colorize('red', urgent.toString())}  中等 (10-20分): ${colorize('yellow', moderate.toString())}  轻微 (<10分): ${colorize('green', minor.toString())}`);
    console.log('═══════════════════════════════════════════════════════\n');
  } catch (e) {
    console.error(colorize('red', `✗ 无法获取差距分析: ${(e as Error).message}`));
    process.exit(1);
  }
}

/**
 * 显示历史趋势
 */
async function showHistory(days: number): Promise<void> {
  try {
    const trendResponse = await apiRequest<{ success: boolean; data: { trends: any[]; summary: string } }>(`GET`, `/api/history?days=${days}`);
    const trend = trendResponse.data;
    const historyResponse = await apiRequest<{ success: boolean; data: any[]; total: number }>('GET', '/api/history');
    const records = historyResponse.data;

    console.log(colorize('cyan', '\n═══════════════════════════════════════════════════════'));
    console.log(colorize('bright', `  历史趋势（近 ${days} 天）`));
    console.log(colorize('cyan', '═══════════════════════════════════════════════════════'));

    if (!records || records.length === 0) {
      console.log(colorize('yellow', '\n  暂无历史记录\n'));
      return;
    }

    // 显示趋势摘要
    if (trend.trends) {
      console.log('\n▸ 各维度趋势:');
      console.log('─'.repeat(60));

      const dimensionNames: Record<string, string> = {
        infrastructure: '基础设施建设',
        data_resources: '数据资源标准化',
        application_effect: '应用效果',
        internet_health: '互联网+医疗健康',
        management: '管理保障',
      };

      for (const t of trend.trends) {
        const trendIcon = t.trend === 'rising' ? colorize('green', '↑') : t.trend === 'falling' ? colorize('red', '↓') : colorize('yellow', '→');
        const dimName = dimensionNames[t.dimension] || t.dimension;
        console.log(`  ${trendIcon} ${dimName.padEnd(12)} ${t.startScore.toString().padStart(3)} → ${t.endScore.toString().padStart(3)} (斜率: ${t.slope.toFixed(2)})`);
      }
    }

    // 显示历史记录列表
    console.log(colorize('cyan', '\n▸ 历史记录:'));
    console.log('─'.repeat(60));

    const dimensionNames: Record<string, string> = {
      infrastructure: 'INF',
      data_resources: 'DAT',
      application_effect: 'APP',
      internet_health: 'NET',
      management: 'MGT',
    };

    for (const record of records.slice(-10).reverse()) {
      const date = new Date(record.date).toLocaleDateString('zh-CN');
      const score = record.overallScore?.toFixed(1) || '-';
      console.log(`  ${date}  综合得分: ${colorize('green', score.padStart(5))}`);
    }

    console.log('\n═══════════════════════════════════════════════════════\n');
  } catch (e) {
    console.error(colorize('red', `✗ 无法获取历史趋势: ${(e as Error).message}`));
    process.exit(1);
  }
}

/**
 * 生成报告
 */
async function generateReport(): Promise<void> {
  try {
    const report = await apiRequest<any>('GET', '/api/report');

    console.log(colorize('cyan', '\n═══════════════════════════════════════════════════════'));
    console.log(colorize('bright', '  互联互通指标达成报告'));
    console.log(colorize('cyan', '═══════════════════════════════════════════════════════'));
    console.log(`\n  生成时间: ${new Date().toLocaleString('zh-CN')}`);

    if (report.totalGaps !== undefined) {
      console.log(`  未达标项: ${colorize('red', report.totalGaps.toString())} 项`);
    }

    if (report.urgentGaps) {
      console.log(colorize('red', '\n▸ 紧急差距 (>20分):'));
      for (const gap of report.urgentGaps) {
        console.log(`  • ${gap.indicatorName}: ${gap.currentScore}/${gap.requiredScore} (差 ${gap.gap} 分)`);
      }
    }

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('  完整报告可导出为 JSON/Excel/PDF 格式');
    console.log('═══════════════════════════════════════════════════════\n');
  } catch (e) {
    console.error(colorize('red', `✗ 生成报告失败: ${(e as Error).message}`));
    process.exit(1);
  }
}

// 创建 CLI 程序
const program = new Command();

program
  .name('interop-cli')
  .description('互联互通指标达成率季票进度系统 CLI')
  .version('1.0.0');

// indicators 子命令
const indicatorsCmd = program
  .command('indicators')
  .alias('ind')
  .description('指标管理');

indicatorsCmd
  .command('list')
  .alias('ls')
  .description('列出所有指标')
  .action(listIndicators);

indicatorsCmd
  .command('update <id> <score>')
  .alias('up')
  .description('更新指标得分')
  .action((id: string, score: string) => {
    const scoreNum = parseFloat(score);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      console.error(colorize('red', '✗ 得分必须在 0-100 之间'));
      process.exit(1);
    }
    updateIndicator(id, scoreNum);
  });

indicatorsCmd
  .command('import <csv-path>')
  .alias('imp')
  .description('从 CSV 导入指标')
  .action((csvPath: string) => importCSV(csvPath));

// season-state 子命令
program
  .command('season-state')
  .alias('season')
  .description('显示季票状态')
  .action(showSeasonState);

// gaps 子命令
program
  .command('gaps')
  .alias('gap')
  .description('显示差距分析清单')
  .action(showGaps);

// history 子命令
program
  .command('history [days]')
  .alias('hist')
  .description('显示历史趋势（默认7天）')
  .action((days?: string) => {
    const daysNum = days ? parseInt(days, 10) : 7;
    if (isNaN(daysNum) || daysNum < 1) {
      console.error(colorize('red', '✗ 天数必须为正整数'));
      process.exit(1);
    }
    showHistory(daysNum);
  });

// report 子命令
program
  .command('report')
  .alias('rep')
  .description('生成未达标项清单报告')
  .action(generateReport);

// 导出 CLI
export { program };

// 启动 CLI
program.parse(process.argv);

// 如果没有提供任何命令，显示帮助
if (!process.argv.slice(2).length) {
  program.outputHelp();
}