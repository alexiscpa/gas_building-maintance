/**
 * 自动设置下拉选单
 * 运行此函数一次，自动为所有工作表设置下拉选单
 */

/**
 * 主函数：设置所有下拉选单
 */
function setupAllDropdowns() {
  Logger.log('开始设置下拉选单...');

  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) || SpreadsheetApp.getActiveSpreadsheet();

  // 设置各个工作表的下拉选单
  setupRoutineInspectionDropdowns(ss);
  setupGardenMaintenanceDropdowns(ss);
  setupRepairTrackingDropdowns(ss);

  // 设置条件式格式（颜色）
  setupConditionalFormatting(ss);

  Logger.log('所有下拉选单设置完成！');
  SpreadsheetApp.getUi().alert('✅ 完成！\n\n所有下拉选单已设置完成。\n请检查各工作表的栏位。');
}

/**
 * 设置例行检点表的下拉选单
 */
function setupRoutineInspectionDropdowns(ss) {
  const sheet = ss.getSheetByName(CONFIG.SHEETS.ROUTINE_INSPECTION);
  if (!sheet) {
    Logger.log('找不到例行检点表');
    return;
  }

  Logger.log('设置例行检点表下拉选单...');

  // 检查区域（C列）
  const areaOptions = [
    'B1工厂',
    '2F工厂',
    '1F自动仓储',
    'B2停车场',
    '3F研发单位',
    '4F研发单位',
    '5F营业及后勤单位',
    '6F公共设施',
    '1F外部庭园',
    '6F空中花园'
  ];
  setDropdownValidation(sheet, 'C2:C1000', areaOptions);

  // 检查结果（E列）
  const resultOptions = ['正常', '异常', '需追踪'];
  setDropdownValidation(sheet, 'E2:E1000', resultOptions);

  // 风险等级（G列）
  const riskOptions = ['紧急', '高', '中', '低'];
  setDropdownValidation(sheet, 'G2:G1000', riskOptions);

  // 是否已修缮（J列）- 勾选框
  setCheckboxValidation(sheet, 'J2:J1000');

  Logger.log('例行检点表设置完成');
}

/**
 * 设置植栽维护表的下拉选单
 */
function setupGardenMaintenanceDropdowns(ss) {
  const sheet = ss.getSheetByName(CONFIG.SHEETS.GARDEN_MAINTENANCE);
  if (!sheet) {
    Logger.log('找不到植栽维护表');
    return;
  }

  Logger.log('设置植栽维护表下拉选单...');

  // 维护区域（C列）
  const areaOptions = ['1F外部庭园', '6F空中花园'];
  setDropdownValidation(sheet, 'C2:C1000', areaOptions);

  // 维护类型（D列）
  const typeOptions = ['例行维护', '季节性维护', '紧急处理'];
  setDropdownValidation(sheet, 'D2:D1000', typeOptions);

  // 排水口状态（F列）
  const drainageOptions = ['畅通', '部分堵塞', '严重堵塞'];
  setDropdownValidation(sheet, 'F2:F1000', drainageOptions);

  // 防水层状况（G列）
  const waterproofOptions = ['良好', '轻微裂缝', '严重龟裂'];
  setDropdownValidation(sheet, 'G2:G1000', waterproofOptions);

  // 灌溉系统（H列）
  const irrigationOptions = ['正常', '部分故障', '完全故障'];
  setDropdownValidation(sheet, 'H2:H1000', irrigationOptions);

  // 植栽健康度（I列）
  const plantHealthOptions = ['健康', '需照护', '需更换'];
  setDropdownValidation(sheet, 'I2:I1000', plantHealthOptions);

  // 树木支架（J列）
  const supportOptions = ['稳固', '松动', '缺失'];
  setDropdownValidation(sheet, 'J2:J1000', supportOptions);

  Logger.log('植栽维护表设置完成');
}

/**
 * 设置修缮追踪表的下拉选单
 */
function setupRepairTrackingDropdowns(ss) {
  const sheet = ss.getSheetByName(CONFIG.SHEETS.REPAIR_TRACKING);
  if (!sheet) {
    Logger.log('找不到修缮追踪表');
    return;
  }

  Logger.log('设置修缮追踪表下拉选单...');

  // 问题类型（E列）
  const problemTypeOptions = ['渗漏水', '设备故障', '植栽问题', '结构问题', '其他'];
  setDropdownValidation(sheet, 'E2:E1000', problemTypeOptions);

  // 风险等级（F列）
  const riskOptions = ['紧急', '高', '中', '低'];
  setDropdownValidation(sheet, 'F2:F1000', riskOptions);

  // 修缮状态（L列）
  const statusOptions = ['待处理', '处理中', '已完成', '延期'];
  setDropdownValidation(sheet, 'L2:L1000', statusOptions);

  // 修缮方式（N列）
  const methodOptions = ['内部处理', '外包厂商'];
  setDropdownValidation(sheet, 'N2:N1000', methodOptions);

  Logger.log('修缮追踪表设置完成');
}

/**
 * 设置下拉选单验证
 */
function setDropdownValidation(sheet, range, options) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(options, true)  // true = 显示下拉箭头
    .setAllowInvalid(false)  // 拒绝无效输入
    .setHelpText('请从清单中选择')
    .build();

  sheet.getRange(range).setDataValidation(rule);
  Logger.log(`  设置下拉选单: ${range} - ${options.length} 个选项`);
}

/**
 * 设置勾选框验证
 */
function setCheckboxValidation(sheet, range) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireCheckbox()
    .build();

  sheet.getRange(range).setDataValidation(rule);
  Logger.log(`  设置勾选框: ${range}`);
}

/**
 * 设置条件式格式（颜色标注）
 */
function setupConditionalFormatting(ss) {
  Logger.log('设置条件式格式（颜色）...');

  // 例行检点表 - 风险等级颜色
  setupRiskLevelFormatting(ss, CONFIG.SHEETS.ROUTINE_INSPECTION, 'G2:G1000');

  // 植栽维护表 - 风险等级颜色
  setupRiskLevelFormatting(ss, CONFIG.SHEETS.GARDEN_MAINTENANCE, 'O2:O1000');

  // 修缮追踪表 - 风险等级颜色
  setupRiskLevelFormatting(ss, CONFIG.SHEETS.REPAIR_TRACKING, 'F2:F1000');

  // 修缮追踪表 - 状态颜色
  setupStatusFormatting(ss, CONFIG.SHEETS.REPAIR_TRACKING, 'L2:L1000');

  Logger.log('条件式格式设置完成');
}

/**
 * 设置风险等级条件式格式
 */
function setupRiskLevelFormatting(ss, sheetName, range) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;

  // 清除现有的条件式格式
  const rules = sheet.getConditionalFormatRules();
  const newRules = rules.filter(rule => {
    const ruleRange = rule.getRanges()[0];
    return ruleRange.getA1Notation() !== range;
  });

  // 紧急 - 红色
  const emergencyRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('紧急')
    .setBackground('#ff0000')
    .setFontColor('#ffffff')
    .setBold(true)
    .setRanges([sheet.getRange(range)])
    .build();

  // 高 - 橙色
  const highRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('高')
    .setBackground('#ff9900')
    .setFontColor('#ffffff')
    .setBold(true)
    .setRanges([sheet.getRange(range)])
    .build();

  // 中 - 黄色
  const mediumRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('中')
    .setBackground('#ffff00')
    .setFontColor('#000000')
    .setRanges([sheet.getRange(range)])
    .build();

  // 低 - 绿色
  const lowRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('低')
    .setBackground('#00ff00')
    .setFontColor('#000000')
    .setRanges([sheet.getRange(range)])
    .build();

  newRules.push(emergencyRule, highRule, mediumRule, lowRule);
  sheet.setConditionalFormatRules(newRules);

  Logger.log(`  设置风险等级颜色: ${sheetName} - ${range}`);
}

/**
 * 设置修缮状态条件式格式
 */
function setupStatusFormatting(ss, sheetName, range) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;

  // 待处理 - 红色背景
  const pendingRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('待处理')
    .setBackground('#ffebee')
    .setFontColor('#d32f2f')
    .setBold(true)
    .setRanges([sheet.getRange(range)])
    .build();

  // 处理中 - 橙色背景
  const processingRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('处理中')
    .setBackground('#fff3e0')
    .setFontColor('#ff6f00')
    .setBold(true)
    .setRanges([sheet.getRange(range)])
    .build();

  // 已完成 - 绿色背景
  const completedRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('已完成')
    .setBackground('#e8f5e9')
    .setFontColor('#4caf50')
    .setBold(true)
    .setRanges([sheet.getRange(range)])
    .build();

  // 延期 - 粉红色背景
  const delayedRule = SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo('延期')
    .setBackground('#fce4ec')
    .setFontColor('#c2185b')
    .setBold(true)
    .setRanges([sheet.getRange(range)])
    .build();

  const rules = sheet.getConditionalFormatRules();
  rules.push(pendingRule, processingRule, completedRule, delayedRule);
  sheet.setConditionalFormatRules(rules);

  Logger.log(`  设置状态颜色: ${sheetName} - ${range}`);
}

/**
 * 移除所有下拉选单（如果需要重新设置）
 */
function removeAllDropdowns() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) || SpreadsheetApp.getActiveSpreadsheet();

  const sheets = [
    CONFIG.SHEETS.ROUTINE_INSPECTION,
    CONFIG.SHEETS.GARDEN_MAINTENANCE,
    CONFIG.SHEETS.REPAIR_TRACKING
  ];

  sheets.forEach(sheetName => {
    const sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      // 移除整个工作表的数据验证
      const range = sheet.getDataRange();
      range.clearDataValidations();
      Logger.log(`移除 ${sheetName} 的下拉选单`);
    }
  });

  SpreadsheetApp.getUi().alert('已移除所有下拉选单');
}
