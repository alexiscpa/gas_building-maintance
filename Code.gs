/**
 * 大楼设备、绿化与防水维护系统
 * Google Apps Script 主程序
 *
 * 功能：
 * 1. 表单提交自动处理
 * 2. 风险等级自动判定
 * 3. 即时通知系统
 * 4. 季节性预警
 * 5. 修缮周期分析
 */

/**
 * 安装触发器
 * 首次部署时执行此函数，设置所有必要的触发器
 */
function installTriggers() {
  // 删除所有现有触发器（避免重复）
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));

  // 1. 每日早上 8:00 检查季节性预警
  ScriptApp.newTrigger('checkSeasonalWarnings')
    .timeBased()
    .atHour(8)
    .everyDays(1)
    .create();

  // 2. 每日晚上 18:00 发送每日摘要
  ScriptApp.newTrigger('sendDailySummary')
    .timeBased()
    .atHour(18)
    .everyDays(1)
    .create();

  Logger.log('触发器安装完成！');
  SpreadsheetApp.getUi().alert('触发器安装成功！\n\n已设置：\n- 每日 8:00 季节性检查\n- 每日 18:00 每日摘要');
}

/**
 * 创建自定义菜单
 * 当工作表打开时自动执行
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();

  ui.createMenu('🏢 维护系统')
    .addItem('📋 初始化工作表', 'initializeAllSheets')
    .addItem('⚙️ 安装触发器', 'installTriggers')
    .addSeparator()
    .addItem('📊 生成本月报表', 'generateCurrentMonthReport')
    .addItem('📧 发送测试通知', 'sendTestNotification')
    .addSeparator()
    .addItem('🔍 分析6F空中花园状况', 'analyzeRoofGarden')
    .addItem('📈 查看高频报修区域', 'showHighFrequencyAreas')
    .addSeparator()
    .addItem('❓ 使用说明', 'showHelpDialog')
    .addToUi();
}

/**
 * 生成本月报表（手动触发）
 */
function generateCurrentMonthReport() {
  const thisMonth = new Date();
  const thisMonthStr = Utilities.formatDate(thisMonth, 'Asia/Taipei', 'yyyy-MM');

  const areaStats = analyzeAreaStatistics(thisMonth);

  const statsSheet = getSheet(CONFIG.SHEETS.AREA_STATISTICS);
  if (statsSheet) {
    // 检查本月是否已有报表
    const data = statsSheet.getDataRange().getValues();
    let existingRow = -1;

    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === thisMonthStr) {
        existingRow = i + 1;
        break;
      }
    }

    // 删除旧数据
    if (existingRow > 0) {
      const areasCount = Object.keys(CONFIG.AREAS).length;
      statsSheet.deleteRows(existingRow, areasCount);
    }

    // 写入新数据
    areaStats.forEach(stat => {
      statsSheet.appendRow([
        thisMonthStr,
        stat.area,
        stat.repairCount,
        stat.waterLeakCount,
        stat.gardenCount,
        stat.equipmentCount,
        stat.avgDays,
        stat.totalCost,
        stat.topIssue,
        stat.suggestion,
        stat.riskLevel
      ]);

      const lastRow = statsSheet.getLastRow();
      setRiskColor(CONFIG.SHEETS.AREA_STATISTICS, lastRow, 11, stat.riskLevel);
    });
  }

  sendMonthlyReportEmail(thisMonthStr, areaStats);

  SpreadsheetApp.getUi().alert('本月报表生成完成！\n报表已发送至指定邮箱。');
}

/**
 * 发送测试通知
 */
function sendTestNotification() {
  const subject = '【测试】大楼维护系统通知测试';
  const body = `
    这是一封测试邮件。

    如果您收到此邮件，表示通知系统运作正常。

    发送时间: ${new Date().toLocaleString('zh-TW')}

    大楼维护管理系统
  `;

  if (CONFIG.NOTIFICATION.ADMIN_EMAIL) {
    MailApp.sendEmail({
      to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
      subject: subject,
      body: body
    });

    SpreadsheetApp.getUi().alert('测试邮件已发送至: ' + CONFIG.NOTIFICATION.ADMIN_EMAIL);
  } else {
    SpreadsheetApp.getUi().alert('请先在 Config.gs 中设置管理员邮箱！');
  }
}

/**
 * 分析6F空中花园状况
 */
function analyzeRoofGarden() {
  const analysis = analyzeAreaRepairFrequency('6F空中花园', 3);

  if (analysis) {
    let message = `【6F空中花园 - 近3个月分析】\n\n`;
    message += `总报修次数: ${analysis.totalRepairs}\n`;
    message += `渗漏水问题: ${analysis.waterLeakCount}\n\n`;

    if (analysis.needComprehensiveRepair) {
      message += `⚠️ 建议采取行动:\n${analysis.reason}\n\n`;
      message += `建议:\n`;
      message += `1. 进行全面防水层检测\n`;
      message += `2. 评估防水翻新的必要性\n`;
      message += `3. 同时检查5F营业及后勤单位是否有渗水\n`;
    } else {
      message += `✓ 目前状况尚可，继续维持例行维护即可。`;
    }

    SpreadsheetApp.getUi().alert(message);
  }
}

/**
 * 显示高频报修区域
 */
function showHighFrequencyAreas() {
  const repairSheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  if (!repairSheet) {
    SpreadsheetApp.getUi().alert('找不到修缮追踪表！');
    return;
  }

  const data = repairSheet.getDataRange().getValues();
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - 1);

  const areaCount = {};

  for (let i = 1; i < data.length; i++) {
    const reportDate = new Date(data[i][1]);
    const area = data[i][3];

    if (reportDate >= cutoffDate) {
      if (!areaCount[area]) areaCount[area] = 0;
      areaCount[area]++;
    }
  }

  // 排序
  const sorted = Object.entries(areaCount).sort((a, b) => b[1] - a[1]);

  let message = '【近一个月高频报修区域】\n\n';
  sorted.forEach(([area, count], index) => {
    message += `${index + 1}. ${area}: ${count}次\n`;
  });

  SpreadsheetApp.getUi().alert(message);
}

/**
 * 显示使用说明
 */
function showHelpDialog() {
  const message = `
【大楼维护管理系统使用说明】

1. 首次使用：
   - 点击「初始化工作表」创建所有必要的工作表
   - 点击「安装触发器」设置自动化功能
   - 在 Config.gs 中设置通知邮箱

2. 日常使用：
   - 通过 Google Forms 提交检查记录
   - 系统会自动判断风险等级
   - 高风险问题会自动发送通知

3. 季节性提醒：
   - 系统会在特定时间自动发送季节性检查提醒
   - 颱風季、梅雨季等会提前通知

4. 报表功能：
   - 每月自动生成统计报表
   - 可手动点击「生成本月报表」查看当月数据

5. 分析功能：
   - 可分析特定区域的维护状况
   - 系统会提供改善建议

如有问题，请联系系统管理员。
  `;

  SpreadsheetApp.getUi().alert(message);
}

/**
 * 测试函数 - 测试表单提交流程
 */
function testFormSubmit() {
  // 模拟例行检点表提交
  const testEvent = {
    values: [
      new Date(),                    // 时间戳记
      '测试人员',                     // 检查人员
      '6F空中花园',                   // 检查区域
      '防水层裂缝检查',               // 检查项目
      '异常',                        // 检查结果
      '发现防水层有明显裂缝，需立即处理',  // 异常描述
      'https://drive.google.com/test'  // 照片连结
    ]
  };

  onRoutineInspectionSubmit(testEvent);

  Logger.log('测试完成');
  SpreadsheetApp.getUi().alert('测试提交完成！请检查工作表和邮件。');
}

/**
 * 测试函数 - 测试植栽维护表提交
 */
function testGardenFormSubmit() {
  const testEvent = {
    values: [
      new Date(),
      '测试人员',
      '6F空中花园',
      '例行维护',
      '排水口落叶清淤,防水层裂缝检查',
      '严重堵塞',
      '轻微裂缝',
      '正常',
      '健康',
      '稳固',
      'https://drive.google.com/test'
    ]
  };

  onGardenMaintenanceSubmit(testEvent);

  Logger.log('植栽维护表测试完成');
  SpreadsheetApp.getUi().alert('植栽维护表测试完成！请检查工作表和邮件。');
}
