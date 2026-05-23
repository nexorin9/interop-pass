// 指标库管理 - 互联互通指标达成率季票进度系统

import { IndicatorItem, Dimension } from '../shared/types';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';

export class IndicatorStore {
  private indicators: Map<string, IndicatorItem> = new Map();

  constructor() {}

  /**
   * 添加指标项
   */
  add(indicator: IndicatorItem): void {
    this.indicators.set(indicator.id, indicator);
  }

  /**
   * 更新指标项
   */
  update(id: string, updates: Partial<IndicatorItem>): boolean {
    const indicator = this.indicators.get(id);
    if (!indicator) return false;
    const updated = { ...indicator, ...updates };
    this.indicators.set(id, updated);
    return true;
  }

  /**
   * 删除指标项
   */
  delete(id: string): boolean {
    return this.indicators.delete(id);
  }

  /**
   * 根据ID查找指标
   */
  findById(id: string): IndicatorItem | undefined {
    return this.indicators.get(id);
  }

  /**
   * 根据维度查找指标
   */
  findByDimension(dimension: Dimension): IndicatorItem[] {
    return Array.from(this.indicators.values()).filter(
      (ind) => ind.dimension === dimension
    );
  }

  /**
   * 获取所有指标
   */
  getAll(): IndicatorItem[] {
    return Array.from(this.indicators.values());
  }

  /**
   * 获取所有指标Map
   */
  getAllAsMap(): Map<string, IndicatorItem> {
    return new Map(this.indicators);
  }

  /**
   * 从CSV导入指标数据
   */
  importFromCSV(csvPath: string): { imported: number; errors: string[] } {
    const errors: string[] = [];
    let imported = 0;

    try {
      const fileContent = fs.readFileSync(csvPath, 'utf-8');
      const records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }) as Record<string, string>[];

      for (const record of records) {
        try {
          const validated = this.validateAndParseRecord(record);
          if (validated) {
            this.indicators.set(validated.id, validated);
            imported++;
          }
        } catch (e) {
          errors.push(`Row ${records.indexOf(record) + 1}: ${(e as Error).message}`);
        }
      }
    } catch (e) {
      errors.push(`File read error: ${(e as Error).message}`);
    }

    return { imported, errors };
  }

  /**
   * 从JSON加载指标数据
   */
  loadFromJSON(jsonPath: string): void {
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    if (Array.isArray(data)) {
      for (const item of data) {
        this.indicators.set(item.id, item);
      }
    }
  }

  /**
   * 保存到JSON文件
   */
  saveToJSON(jsonPath: string): void {
    const data = Array.from(this.indicators.values());
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), 'utf-8');
  }

  /**
   * 校验并解析CSV记录
   */
  private validateAndParseRecord(record: Record<string, string>): IndicatorItem | null {
    // 检查必填字段
    const requiredFields = ['id', 'name', 'dimension', 'mandatory', 'maxScore'];
    for (const field of requiredFields) {
      if (!record[field] || record[field].trim() === '') {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // 校验维度值
    const dimensionValue = record.dimension.trim();
    const validDimensions = Object.values(Dimension);
    if (!validDimensions.includes(dimensionValue as Dimension)) {
      throw new Error(`Invalid dimension: ${dimensionValue}`);
    }

    // 校验数值范围
    const maxScore = parseFloat(record.maxScore);
    if (isNaN(maxScore) || maxScore < 0 || maxScore > 100) {
      throw new Error(`Invalid maxScore: ${record.maxScore} (must be 0-100)`);
    }

    const currentScore = record.currentScore ? parseFloat(record.currentScore) : 0;
    if (isNaN(currentScore) || currentScore < 0 || currentScore > 100) {
      throw new Error(`Invalid currentScore: ${record.currentScore} (must be 0-100)`);
    }

    // 校验 mandatory
    const mandatory = record.mandatory.toLowerCase() === 'true' || record.mandatory === '1';

    // 校验 status
    let status: IndicatorItem['status'] = 'not_started';
    if (record.status) {
      const validStatuses = ['not_started', 'in_progress', 'achieved', 'exceeded'];
      if (!validStatuses.includes(record.status)) {
        throw new Error(`Invalid status: ${record.status}`);
      }
      status = record.status as IndicatorItem['status'];
    } else if (currentScore > 0) {
      status = currentScore >= maxScore ? 'achieved' : 'in_progress';
    }

    return {
      id: record.id.trim(),
      name: record.name.trim(),
      dimension: dimensionValue as Dimension,
      mandatory,
      maxScore,
      currentScore,
      status,
    };
  }

  /**
   * 加载内置默认指标数据
   */
  loadBuiltIn(): void {
    const builtInIndicators: IndicatorItem[] = [
      // 基础设施建设维度 (约10个指标)
      { id: 'INF001', name: '电子病历系统功能与应用水平', dimension: Dimension.Infrastructure, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF002', name: '医院信息管理系统建设', dimension: Dimension.Infrastructure, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF003', name: '医学影像系统建设', dimension: Dimension.Infrastructure, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF004', name: '实验室信息系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF005', name: '手术麻醉信息系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF006', name: '重症监护信息系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF007', name: '血液透析信息系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF008', name: '合理用药系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF009', name: '体检信息系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'INF010', name: '随访管理信息系统', dimension: Dimension.Infrastructure, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },

      // 数据资源标准化维度 (约10个指标)
      { id: 'DAT001', name: '患者主索引建立与使用', dimension: Dimension.DataResources, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT002', name: '电子病历数据结构化', dimension: Dimension.DataResources, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT003', name: '检验结果标准化', dimension: Dimension.DataResources, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT004', name: '医学影像数据标准化', dimension: Dimension.DataResources, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT005', name: '医嘱数据标准化', dimension: Dimension.DataResources, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT006', name: '药品主数据标准化', dimension: Dimension.DataResources, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT007', name: '诊断编码标准化', dimension: Dimension.DataResources, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT008', name: '病案首页数据质量', dimension: Dimension.DataResources, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT009', name: '数据元标准化', dimension: Dimension.DataResources, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'DAT010', name: '术语编码标准化', dimension: Dimension.DataResources, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },

      // 应用效果维度 (约10个指标)
      { id: 'APP001', name: '互联互通服务调用量', dimension: Dimension.ApplicationEffect, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP002', name: '区域信息共享程度', dimension: Dimension.ApplicationEffect, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP003', name: '公卫数据上传质量', dimension: Dimension.ApplicationEffect, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP004', name: '电子健康档案建档率', dimension: Dimension.ApplicationEffect, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP005', name: '双向转诊业务开展', dimension: Dimension.ApplicationEffect, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP006', name: '远程医疗服务', dimension: Dimension.ApplicationEffect, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP007', name: '处方流转与审核', dimension: Dimension.ApplicationEffect, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP008', name: '慢性病管理信息化', dimension: Dimension.ApplicationEffect, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP009', name: '妇幼保健信息化', dimension: Dimension.ApplicationEffect, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'APP010', name: '急救系统对接', dimension: Dimension.ApplicationEffect, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },

      // 互联网+医疗健康维度 (约8个指标)
      { id: 'NET001', name: '互联网医院建设', dimension: Dimension.InternetHealth, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET002', name: '预约挂号覆盖率', dimension: Dimension.InternetHealth, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET003', name: '诊间结算覆盖率', dimension: Dimension.InternetHealth, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET004', name: '移动查房与护理', dimension: Dimension.InternetHealth, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET005', name: '自助服务终端部署', dimension: Dimension.InternetHealth, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET006', name: '电子票据使用', dimension: Dimension.InternetHealth, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET007', name: '处方外流与药店对接', dimension: Dimension.InternetHealth, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'NET008', name: '患者端应用服务', dimension: Dimension.InternetHealth, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },

      // 管理保障维度 (约8个指标)
      { id: 'MGT001', name: '信息安全等级保护', dimension: Dimension.Management, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT002', name: '网络安全防护', dimension: Dimension.Management, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT003', name: '数据安全与隐私保护', dimension: Dimension.Management, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT004', name: '信息化管理制度', dimension: Dimension.Management, mandatory: true, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT005', name: '应急响应机制', dimension: Dimension.Management, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT006', name: '运维监控体系', dimension: Dimension.Management, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT007', name: '培训与考核', dimension: Dimension.Management, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
      { id: 'MGT008', name: '供应商管理', dimension: Dimension.Management, mandatory: false, maxScore: 100, currentScore: 0, status: 'not_started' },
    ];

    for (const indicator of builtInIndicators) {
      this.indicators.set(indicator.id, indicator);
    }
  }
}

// 默认导出单例
export const indicatorStore = new IndicatorStore();
indicatorStore.loadBuiltIn();