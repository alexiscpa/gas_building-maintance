/**
 * 分析系统模块
 * 负责统计分析和生成报表
 */

/**
 * 生成月度报表
 * 统计上个月的维护数据
 */
function generateMonthlyReport() {
  const today = new Date();
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthStr = Utilities.formatDate(lastMonth, 'Asia/Taipei', 'yyyy-MM');

  Logger.log(`生成月度报表: ${lastMonthStr}`);

  // 统计各区域数据
  const areaStats = analyzeAreaStatistics(lastMonth);

  // 写入统计表
  const statsSheet = getSheet(CONFIG.SHEETS.AREA_STATISTICS);
  if (statsSheet) {
    areaStats.forEach(stat => {
      statsSheet.appendRow([
        lastMonthStr,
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

      // 设置风险颜色
      const lastRow = statsSheet.getLastRow();
      setRiskColor(CONFIG.SHEETS.AREA_STATISTICS, lastRow, 11, stat.riskLevel);
    });
  }

  // 发送月度报表邮件
  sendMonthlyReportEmail(lastMonthStr, areaStats);

  Logger.log('月度报表生成完成');
}

/**
 * 分析各区域统计数据
 */
function analyzeAreaStatistics(targetMonth) {
  const repairSheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  if (!repairSheet) return [];

  const data = repairSheet.getDataRange().getValues();
  const targetMonthStr = Utilities.formatDate(targetMonth, 'Asia/Taipei', 'yyyy-MM');

  // 初始化统计对象
  const stats = {};
  Object.keys(CONFIG.AREAS).forEach(area => {
    stats[area] = {
      area: area,
      repairCount: 0,
      waterLeakCount: 0,
      gardenCount: 0,
      equipmentCount: 0,
      totalDays: 0,
      completedCount: 0,
      totalCost: 0,
      issues: {}
    };
  });

  // 遍历修缮记录
  for (let i = 1; i < data.length; i++) {
    const reportDate = new Date(data[i][1]);
    const monthStr = Utilities.formatDate(reportDate, 'Asia/Taipei', 'yyyy-MM');

    if (monthStr === targetMonthStr) {
      const area = data[i][3];
      const problemType = data[i][4];
      const completeDate = data[i][10];
      const cost = data[i][12] || 0;

      if (stats[area]) {
        stats[area].repairCount++;

        // 分类统计
        if (problemType === '渗漏水') stats[area].waterLeakCount++;
        if (problemType === '植栽问题') stats[area].gardenCount++;
        if (problemType === '设备故障') stats[area].equipmentCount++;

        // 成本统计
        stats[area].totalCost += Number(cost);

        // 处理天数统计
        if (completeDate) {
          const reportDateTime = new Date(data[i][1]);
          const completeDateTime = new Date(completeDate);
          const days = Math.floor((completeDateTime - reportDateTime) / (1000 * 60 * 60 * 24));
          stats[area].totalDays += days;
          stats[area].completedCount++;
        }

        // 问题类型统计
        if (!stats[area].issues[problemType]) {
          stats[area].issues[problemType] = 0;
        }
        stats[area].issues[problemType]++;
      }
    }
  }

  // 计算平均值和生成建议
  const result = [];
  Object.keys(stats).forEach(area => {
    const stat = stats[area];

    // 计算平均处理天数
    const avgDays = stat.completedCount > 0 ?
      Math.round(stat.totalDays / stat.completedCount) : 0;

    // 找出最高频问题
    let topIssue = '无';
    let maxCount = 0;
    Object.keys(stat.issues).forEach(issue => {
      if (stat.issues[issue] > maxCount) {
        maxCount = stat.issues[issue];
        topIssue = issue;
      }
    });

    // 生成改善建议
    const suggestion = generateImprovementSuggestion(area, stat);

    // 评估风险等级
    const riskLevel = assessAreaRisk(area, stat);

    result.push({
      area: area,
      repairCount: stat.repairCount,
      waterLeakCount: stat.waterLeakCount,
      gardenCount: stat.gardenCount,
      equipmentCount: stat.equipmentCount,
      avgDays: avgDays,
      totalCost: stat.totalCost,
      topIssue: topIssue + (maxCount > 0 ? ` (${maxCount}次)` : ''),
      suggestion: suggestion,
      riskLevel: riskLevel
    });
  });

  return result;
}

/**
 * 生成改善建议
 */
function generateImprovementSuggestion(area, stat) {
  const suggestions = [];

  // 高频修缮建议
  if (stat.repairCount > CONFIG.REPAIR_THRESHOLD.MONTHLY_COUNT) {
    suggestions.push(`【高频报修】单月报修${stat.repairCount}次，建议进行根本性改善评估`);
  }

  // 6F空中花园特别建议
  if (area === '6F空中花园') {
    if (stat.waterLeakCount >= CONFIG.REPAIR_THRESHOLD.WATERPROOF_COUNT) {
      suggestions.push(`【防水问题】单月渗漏水${stat.waterLeakCount}次，强烈建议进行全面防水翻新，而非局部补漏`);
    }

    if (stat.gardenCount > 2) {
      suggestions.push(`【植栽维护】建议增加例行维护频率，或评估改用低维护植栽`);
    }

    if (stat.repairCount > 0) {
      suggestions.push(`注意检查5F营业及后勤单位是否有连带渗水问题`);
    }
  }

  // 5F营业及后勤单位特别建议
  if (area === '5F营业及后勤单位' && stat.waterLeakCount > 0) {
    suggestions.push(`【重要】位于空中花园正下方，渗水问题根源应为6F防水层，建议优先处理楼上防水`);
  }

  // 3F研发单位特别建议
  if (area === '3F研发单位' && stat.waterLeakCount > 0) {
    suggestions.push(`位于空中花园下方区域，建议同步检查6F防水状况`);
  }

  // 设备故障建议
  if (stat.equipmentCount > 3) {
    suggestions.push(`【设备老化】25年建筑设备可能老化，建议评估汰换计划`);
  }

  // 平均处理天数建议
  if (stat.avgDays > 7) {
    suggestions.push(`平均处理天数${stat.avgDays}天偏长，建议优化修缮流程或增加人力`);
  }

  // 成本建议
  if (stat.totalCost > 50000) {
    suggestions.push(`单月维护成本达NT$${stat.totalCost.toLocaleString()}，建议评估预防性维护投资`);
  }

  return suggestions.length > 0 ? suggestions.join('；') : '维持现有维护频率';
}

/**
 * 评估区域风险等级
 */
function assessAreaRisk(area, stat) {
  // 6F空中花园特殊评级
  if (area === '6F空中花园') {
    if (stat.waterLeakCount >= 2 || stat.repairCount > 5) return '紧急';
    if (stat.waterLeakCount >= 1 || stat.repairCount > 3) return '高';
    if (stat.repairCount > 1) return '中';
    return '低';
  }

  // 5F、3F 如果有渗水 = 高风险
  if ((area === '5F营业及后勤单位' || area === '3F研发单位') && stat.waterLeakCount > 0) {
    return '高';
  }

  // 一般区域评级
  if (stat.repairCount > 5) return '高';
  if (stat.repairCount > 3) return '中';
  if (stat.repairCount > 0) return '低';
  return '低';
}

/**
 * 发送月度报表邮件
 */
function sendMonthlyReportEmail(monthStr, areaStats) {
  const subject = `【月度报表】${monthStr} 大楼维护统计分析`;

  // 计算总计
  let totalRepairs = 0;
  let totalWaterLeaks = 0;
  let totalCost = 0;
  let highRiskAreas = [];

  areaStats.forEach(stat => {
    totalRepairs += stat.repairCount;
    totalWaterLeaks += stat.waterLeakCount;
    totalCost += stat.totalCost;
    if (stat.riskLevel === '紧急' || stat.riskLevel === '高') {
      highRiskAreas.push({area: stat.area, risk: stat.riskLevel});
    }
  });

  // 生成统计表格HTML
  let statsTableHtml = '';
  areaStats.forEach(stat => {
    if (stat.repairCount > 0) {  // 只显示有报修的区域
      const riskColor = stat.riskLevel === '紧急' ? '#d32f2f' :
                        stat.riskLevel === '高' ? '#ff6f00' :
                        stat.riskLevel === '中' ? '#fbc02d' : '#4caf50';

      statsTableHtml += `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${stat.area}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${stat.repairCount}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center; ${stat.waterLeakCount > 0 ? 'color: red; font-weight: bold;' : ''}">${stat.waterLeakCount}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${stat.equipmentCount}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${stat.gardenCount}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${stat.avgDays}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">NT$${stat.totalCost.toLocaleString()}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center; color: ${riskColor}; font-weight: bold;">${stat.riskLevel}</td>
        </tr>
      `;
    }
  });

  // 生成改善建议HTML
  let suggestionsHtml = '';
  areaStats.forEach(stat => {
    if (stat.riskLevel === '紧急' || stat.riskLevel === '高' || stat.suggestion !== '维持现有维护频率') {
      suggestionsHtml += `
        <div style="margin-bottom: 15px; padding: 15px; background-color: ${stat.riskLevel === '紧急' ? '#ffebee' : '#fff3e0'}; border-left: 4px solid ${stat.riskLevel === '紧急' ? '#d32f2f' : '#ff6f00'};">
          <h4 style="margin-top: 0;">${stat.area} - ${stat.riskLevel}风险</h4>
          <p><strong>高频问题：</strong>${stat.topIssue}</p>
          <p><strong>改善建议：</strong>${stat.suggestion}</p>
        </div>
      `;
    }
  });

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #1565c0; color: white; padding: 20px; border-radius: 5px;">
      <h2>📊 ${monthStr} 大楼维护月度报表</h2>
    </div>

    <div style="padding: 20px; background-color: #f5f5f5; margin-top: 10px;">
      <h3>📈 本月总览</h3>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
        <tr>
          <td style="padding: 15px; background-color: #e3f2fd; border: 1px solid #ddd; width: 33%;">
            <div style="font-size: 14px; color: #666;">总报修次数</div>
            <div style="font-size: 32px; font-weight: bold; color: #1565c0;">${totalRepairs}</div>
          </td>
          <td style="padding: 15px; background-color: #ffebee; border: 1px solid #ddd; width: 33%;">
            <div style="font-size: 14px; color: #666;">渗漏水问题</div>
            <div style="font-size: 32px; font-weight: bold; color: #d32f2f;">${totalWaterLeaks}</div>
          </td>
          <td style="padding: 15px; background-color: #f3e5f5; border: 1px solid #ddd; width: 33%;">
            <div style="font-size: 14px; color: #666;">总维护成本</div>
            <div style="font-size: 24px; font-weight: bold; color: #6a1b9a;">NT$${totalCost.toLocaleString()}</div>
          </td>
        </tr>
      </table>

      ${highRiskAreas.length > 0 ? `
      <div style="margin-top: 20px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107;">
        <h4>⚠️ 高风险区域警示</h4>
        <ul>
          ${highRiskAreas.map(item => `<li><strong>${item.area}</strong> - ${item.risk}风险</li>`).join('')}
        </ul>
      </div>
      ` : ''}

      <h3 style="margin-top: 30px;">📋 各区域详细统计</h3>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
        <thead>
          <tr style="background-color: #37474f; color: white;">
            <th style="padding: 10px; border: 1px solid #ddd;">区域</th>
            <th style="padding: 10px; border: 1px solid #ddd;">报修次数</th>
            <th style="padding: 10px; border: 1px solid #ddd;">渗漏水</th>
            <th style="padding: 10px; border: 1px solid #ddd;">设备故障</th>
            <th style="padding: 10px; border: 1px solid #ddd;">植栽问题</th>
            <th style="padding: 10px; border: 1px solid #ddd;">平均处理天数</th>
            <th style="padding: 10px; border: 1px solid #ddd;">累计成本</th>
            <th style="padding: 10px; border: 1px solid #ddd;">风险评级</th>
          </tr>
        </thead>
        <tbody>
          ${statsTableHtml}
        </tbody>
      </table>

      ${suggestionsHtml ? `
      <h3 style="margin-top: 30px;">💡 改善建议</h3>
      ${suggestionsHtml}
      ` : ''}

      <div style="margin-top: 30px; padding: 20px; background-color: #e8f5e9; border-left: 4px solid #4caf50;">
        <h4>📌 本月重点提醒</h4>
        <ul>
          <li>25年建筑进入老化期，建议逐步规划设备更新与防水翻新</li>
          <li>6F空中花园为关键区域，需持续加强维护</li>
          <li>建立预防性维护计划，降低紧急报修频率</li>
          ${isTyphoonSeason() ? '<li style="color: #d32f2f; font-weight: bold;">【颱風季】请特别注意排水系统与防水层状况</li>' : ''}
        </ul>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #263238; color: white; font-size: 12px;">
      <p>此邮件由大楼维护管理系统自动发送</p>
      <p>详细数据请查看 Google Sheets「区域统计表」</p>
    </div>
  </body>
</html>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
    subject: subject,
    htmlBody: body
  });

  Logger.log(`月度报表已发送: ${monthStr}`);
}

/**
 * 分析特定区域的修缮频率
 * 用于判断是否需要全面改善
 */
function analyzeAreaRepairFrequency(area, months = 3) {
  const repairSheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  if (!repairSheet) return null;

  const data = repairSheet.getDataRange().getValues();
  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - months);

  let totalRepairs = 0;
  let waterLeakCount = 0;
  let sameProblemCount = {};

  for (let i = 1; i < data.length; i++) {
    const reportDate = new Date(data[i][1]);
    const reportArea = data[i][3];
    const problemType = data[i][4];

    if (reportArea === area && reportDate >= cutoffDate) {
      totalRepairs++;

      if (problemType === '渗漏水') waterLeakCount++;

      if (!sameProblemCount[problemType]) {
        sameProblemCount[problemType] = 0;
      }
      sameProblemCount[problemType]++;
    }
  }

  // 判断是否需要全面改善
  let needComprehensiveRepair = false;
  let reason = '';

  if (totalRepairs > CONFIG.REPAIR_THRESHOLD.QUARTERLY_COUNT) {
    needComprehensiveRepair = true;
    reason = `近${months}个月报修${totalRepairs}次，频率过高`;
  }

  if (area === '6F空中花园' && waterLeakCount >= 3) {
    needComprehensiveRepair = true;
    reason = `近${months}个月渗漏水问题${waterLeakCount}次，建议全面防水翻新`;
  }

  return {
    area: area,
    months: months,
    totalRepairs: totalRepairs,
    waterLeakCount: waterLeakCount,
    needComprehensiveRepair: needComprehensiveRepair,
    reason: reason
  };
}
