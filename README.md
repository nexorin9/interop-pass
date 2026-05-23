# InteropPass — 互联互通指标达成率季票进度系统

将国家医疗健康信息互联互通标准化成熟度测评的指标项做成「季票进度条+关卡解锁」形式。信息科录入当前各指标完成状态，系统自动计算等级达成率、各维度得分、差距分析，输出「未达标项清单+建议行动」。支持轻嵌入（企业微信/院内门户卡片）。

## 核心功能

- **指标库管理**：内置 2025 版互联互通测评指标项，支持 CSV 导入
- **规则计算引擎**：基于《医疗健康信息互联互通标准化成熟度测评方案》计算等级达成率
- **季票进度可视化**：游戏化进度条 + 关卡解锁动画
- **差距分析**：未达标项清单 + 建议行动
- **多角色视图**：信息科 / 医务科 / 科主任
- **轻嵌入**：企业微信 / 院内门户卡片

## 技术栈

- **后端**：Node.js + Express + TypeScript
- **前端**：React 18 + TypeScript
- **数据存储**：JSON 文件（无数据库依赖）
- **可视化**：Recharts

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
npm start
```

## 项目结构

```
interop-pass/
├── data/                    # 数据存储目录
│   ├── indicators.json       # 指标数据
│   └── history.jsonl         # 历史记录
├── templates/                # 报告模板
├── src/
│   ├── server/               # Express API 服务
│   │   ├── routes/           # API 路由
│   │   ├── controllers/      # 控制器
│   │   ├── middleware/        # 中间件
│   │   └── storage.ts        # JSON 存储抽象
│   ├── client/               # React 前端
│   │   ├── components/       # UI 组件
│   │   ├── pages/            # 页面
│   │   └── styles/           # 样式
│   ├── engine/               # 规则引擎
│   │   ├── calculator.ts     # 等级计算
│   │   ├── season.ts         # 季票状态机
│   │   └── history.ts        # 历史追踪
│   └── shared/               # 共享类型
│       └── types.ts
├── .gitignore
├── package.json
└── tsconfig.json
```

## CLI 使用

```bash
# 列出所有指标
npx interop-cli indicators list

# 更新指标得分
npx interop-cli indicators update <id> <score>

# 导入 CSV
npx interop-cli indicators import <csv-path>

# 查看季票状态
npx interop-cli season-state

# 查看差距分析
npx interop-cli gaps

# 查看历史趋势
npx interop-cli history <days>

# 生成报告
npx interop-cli report
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/indicators | 获取所有指标 |
| POST | /api/indicators/import | 导入 CSV |
| PUT | /api/indicators/:id | 更新指标得分 |
| GET | /api/season-state | 获取季票状态 |
| GET | /api/gaps | 获取差距分析 |
| GET | /api/history | 获取历史趋势 |
| POST | /api/season-state/record | 记录当前状态 |
| GET | /api/report | 生成报告 |
| GET | /api/export | 导出嵌入卡片 |

## 维度说明

系统按五大维度评估：

1. **基础设施建设**：网络、服务器、存储等基础设施
2. **数据资源标准化**：数据格式、编码、术语标准化
3. **应用效果**：系统在实际业务中的应用效果
4. **互联网+医疗健康**：互联网医院、远程医疗等
5. **管理保障**：信息安全、隐私保护等

## 等级体系

| 等级 | 要求 |
|------|------|
| 四级甲等 | 总分 ≥ 90，各维度 ≥ 80 |
| 四级乙等 | 总分 ≥ 80，各维度 ≥ 70 |
| 三级甲等 | 总分 ≥ 75，各维度 ≥ 65 |
| 三级乙等 | 总分 ≥ 65，各维度 ≥ 55 |
| 二级 | 总分 ≥ 55，各维度 ≥ 45 |
| 一级 | 总分 ≥ 40 |

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |