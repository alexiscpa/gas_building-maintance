/**
 * Google Sheets 管理模块
 * 负责创建和管理所有工作表
 */

/**
 * 初始化所有工作表
 * 首次运行时执行此函数
 */
function initializeAllSheets() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) || SpreadsheetApp.getActiveSpreadsheet();

  // 创建所有必要的工作表
  createRoutineInspectionSheet(ss);
  createGardenMaintenanceSheet(ss);
  createRepairTrackingSheet(ss);
  createAreaStatisticsSheet(ss);

  Logger.log('所有工作表初始化完成！');
  SpreadsheetApp.getUi().alert('系统初始化完成！\n所有工作表已建立。');
}

/**
 * 创建例行检点表
 */
function createRoutineInspectionSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEETS.ROUTINE_INSPECTION);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEETS.ROUTINE_INSPECTION);
  } else {
    sheet.clear();
  }

  // 设置表头
  const headers = [
    '时间戳记',
    '检查人员',
    '检查区域',
    '检查项目',
    '检查结果',
    '异常描述',
    '风险等级',
    '照片连结',
    '后续处理',
    '是否已修缮',
    '修缮日期',
    '报修编号'
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // 格式化表头
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#4285f4')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');

  // 设置列宽
  sheet.setColumnWidth(1, 150);  // 时间戳记
  sheet.setColumnWidth(2, 100);  // 检查人员
  sheet.setColumnWidth(3, 120);  // 检查区域
  sheet.setColumnWidth(4, 150);  // 检查项目
  sheet.setColumnWidth(5, 100);  // 检查结果
  sheet.setColumnWidth(6, 250);  // 异常描述
  sheet.setColumnWidth(7, 80);   // 风险等级
  sheet.setColumnWidth(8, 200);  // 照片连结
  sheet.setColumnWidth(9, 200);  // 后续处理
  sheet.setColumnWidth(10, 80);  // 是否已修缮
  sheet.setColumnWidth(11, 100); // 修缮日期
  sheet.setColumnWidth(12, 120); // 报修编号

  // 冻结表头
  sheet.setFrozenRows(1);

  return sheet;
}

/**
 * 创建植栽维护表
 */
function createGardenMaintenanceSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEETS.GARDEN_MAINTENANCE);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEETS.GARDEN_MAINTENANCE);
  } else {
    sheet.clear();
  }

  const headers = [
    '时间戳记',
    '维护人员',
    '维护区域',
    '维护类型',
    '检查项目清单',
    '排水口状态',
    '防水层状况',
    '灌溉系统',
    '植栽健康度',
    '树木支架',
    '照片连结',
    '季节标记',
    '气候警示',
    '处理建议',
    '风险等级',
    '报修编号'
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // 格式化表头
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#0f9d58')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');

  // 设置列宽
  sheet.setColumnWidth(1, 150);
  sheet.setColumnWidth(2, 100);
  sheet.setColumnWidth(3, 120);
  sheet.setColumnWidth(4, 120);
  sheet.setColumnWidth(5, 250);
  sheet.setColumnWidth(6, 100);
  sheet.setColumnWidth(7, 100);
  sheet.setColumnWidth(8, 100);
  sheet.setColumnWidth(9, 100);
  sheet.setColumnWidth(10, 100);
  sheet.setColumnWidth(11, 200);
  sheet.setColumnWidth(12, 80);
  sheet.setColumnWidth(13, 80);
  sheet.setColumnWidth(14, 250);
  sheet.setColumnWidth(15, 80);
  sheet.setColumnWidth(16, 120);

  sheet.setFrozenRows(1);

  return sheet;
}

/**
 * 创建修缮追踪表
 */
function createRepairTrackingSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEETS.REPAIR_TRACKING);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  } else {
    sheet.clear();
  }

  const headers = [
    '报修编号',
    '报修日期',
    '报修人',
    '问题区域',
    '问题类型',
    '风险等级',
    '问题描述',
    '照片连结',
    '指派人员',
    '预计完成日',
    '实际完成日',
    '修缮状态',
    '修缮成本',
    '修缮方式',
    '效果验证',
    '复发次数'
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // 格式化表头
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#f4b400')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');

  // 设置列宽
  sheet.setColumnWidth(1, 120);
  sheet.setColumnWidth(2, 150);
  sheet.setColumnWidth(3, 100);
  sheet.setColumnWidth(4, 120);
  sheet.setColumnWidth(5, 120);
  sheet.setColumnWidth(6, 80);
  sheet.setColumnWidth(7, 250);
  sheet.setColumnWidth(8, 200);
  sheet.setColumnWidth(9, 100);
  sheet.setColumnWidth(10, 100);
  sheet.setColumnWidth(11, 100);
  sheet.setColumnWidth(12, 100);
  sheet.setColumnWidth(13, 100);
  sheet.setColumnWidth(14, 100);
  sheet.setColumnWidth(15, 200);
  sheet.setColumnWidth(16, 80);

  sheet.setFrozenRows(1);

  return sheet;
}

/**
 * 创建区域统计表
 */
function createAreaStatisticsSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEETS.AREA_STATISTICS);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEETS.AREA_STATISTICS);
  } else {
    sheet.clear();
  }

  const headers = [
    '统计月份',
    '区域名称',
    '报修次数',
    '渗漏水次数',
    '植栽相关',
    '设备故障',
    '平均处理天数',
    '累计成本',
    '高频问题',
    '改善建议',
    '风险评级'
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // 格式化表头
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#db4437')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');

  // 设置列宽
  sheet.setColumnWidth(1, 100);
  sheet.setColumnWidth(2, 120);
  sheet.setColumnWidth(3, 80);
  sheet.setColumnWidth(4, 100);
  sheet.setColumnWidth(5, 80);
  sheet.setColumnWidth(6, 80);
  sheet.setColumnWidth(7, 120);
  sheet.setColumnWidth(8, 100);
  sheet.setColumnWidth(9, 150);
  sheet.setColumnWidth(10, 300);
  sheet.setColumnWidth(11, 80);

  sheet.setFrozenRows(1);

  return sheet;
}

/**
 * 获取工作表
 */
function getSheet(sheetName) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) || SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(sheetName);
}

/**
 * 添加数据行到指定工作表
 */
function appendRowToSheet(sheetName, rowData) {
  const sheet = getSheet(sheetName);
  if (!sheet) {
    Logger.log(`工作表 ${sheetName} 不存在`);
    return false;
  }

  sheet.appendRow(rowData);
  return true;
}

/**
 * 更新特定单元格
 */
function updateCell(sheetName, row, col, value) {
  const sheet = getSheet(sheetName);
  if (!sheet) return false;

  sheet.getRange(row, col).setValue(value);
  return true;
}

/**
 * 根据条件查找行
 */
function findRowByValue(sheetName, columnIndex, searchValue) {
  const sheet = getSheet(sheetName);
  if (!sheet) return -1;

  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {  // 从1开始跳过表头
    if (data[i][columnIndex - 1] === searchValue) {
      return i + 1;  // 返回实际行号（从1开始）
    }
  }

  return -1;
}

/**
 * 设置单元格颜色（根据风险等级）
 */
function setRiskColor(sheetName, row, col, riskLevel) {
  const sheet = getSheet(sheetName);
  if (!sheet) return;

  const cell = sheet.getRange(row, col);

  switch(riskLevel) {
    case '紧急':
      cell.setBackground('#ff0000').setFontColor('#ffffff').setFontWeight('bold');
      break;
    case '高':
      cell.setBackground('#ff9900').setFontColor('#ffffff');
      break;
    case '中':
      cell.setBackground('#ffff00').setFontColor('#000000');
      break;
    case '低':
      cell.setBackground('#00ff00').setFontColor('#000000');
      break;
    default:
      cell.setBackground('#ffffff');
  }
}
