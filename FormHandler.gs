/**
 * 表单处理模块
 * 处理 Google Forms 提交的数据
 */

/**
 * 表单提交触发器 - 例行检点表
 * 这个函数会在 Google Form 提交时自动触发
 */
function onRoutineInspectionSubmit(e) {
  try {
    Logger.log('收到例行检点表提交');

    // 获取表单回应
    const responses = e.values;

    // 解析表单数据（根据实际表单栏位顺序调整）
    const timestamp = responses[0];
    const inspector = responses[1];
    const area = responses[2];
    const checkItem = responses[3];
    const result = responses[4];
    const description = responses[5] || '';
    const photoLink = responses[6] || '';

    // 判断风险等级
    const riskLevel = determineRiskLevel(area, checkItem, result, description, photoLink);

    // 自动生成后续处理建议
    const followUp = generateFollowUpSuggestion(riskLevel, area, checkItem, description);

    // 生成报修编号（如果需要）
    let repairId = '';
    if (riskLevel === '紧急' || riskLevel === '高') {
      repairId = generateRepairId();
    }

    // 准备写入数据
    const rowData = [
      timestamp,
      inspector,
      area,
      checkItem,
      result,
      description,
      riskLevel,
      photoLink,
      followUp,
      false,  // 是否已修缮
      '',     // 修缮日期
      repairId
    ];

    // 写入例行检点表
    appendRowToSheet(CONFIG.SHEETS.ROUTINE_INSPECTION, rowData);

    // 获取刚刚新增的行号
    const sheet = getSheet(CONFIG.SHEETS.ROUTINE_INSPECTION);
    const lastRow = sheet.getLastRow();

    // 设置风险等级颜色
    setRiskColor(CONFIG.SHEETS.ROUTINE_INSPECTION, lastRow, 7, riskLevel);

    // 如果有高风险或紧急情况，创建报修单
    if (riskLevel === '紧急' || riskLevel === '高') {
      createRepairTicket(repairId, timestamp, inspector, area, checkItem, riskLevel, description, photoLink);

      // 发送即时通知
      sendEmergencyNotification(area, checkItem, riskLevel, description, photoLink, inspector);
    }

    // 特别处理：6F空中花园的防水问题
    if (area === '6F空中花园' && isWaterproofIssue(checkItem, description)) {
      sendWaterproofWarning(area, checkItem, description, photoLink, inspector);

      // 同时通知5F营业及后勤单位检查天花板
      sendFloorBelowWarning('5F营业及后勤单位', checkItem, description);
    }

    // 特别处理：5F或3F发现渗水，通知检查6F空中花园
    if ((area === '5F营业及后勤单位' || area === '3F研发单位') && isWaterDamage(description)) {
      sendRoofGardenCheckRequest(area, description);
    }

    Logger.log(`例行检点处理完成 - 风险等级: ${riskLevel}`);

  } catch (error) {
    Logger.log('表单处理错误: ' + error.toString());
    sendErrorNotification(error);
  }
}

/**
 * 表单提交触发器 - 植栽维护表
 */
function onGardenMaintenanceSubmit(e) {
  try {
    Logger.log('收到植栽维护表提交');

    const responses = e.values;

    const timestamp = responses[0];
    const maintainer = responses[1];
    const area = responses[2];
    const maintenanceType = responses[3];
    const checkList = responses[4] || '';
    const drainageStatus = responses[5] || '';
    const waterproofStatus = responses[6] || '';
    const irrigationStatus = responses[7] || '';
    const plantHealth = responses[8] || '';
    const treeSupport = responses[9] || '';
    const photoLink = responses[10] || '';

    // 自动标记季节和气候
    const season = getCurrentSeason();
    const climateWarning = getClimateWarning();

    // 生成处理建议
    const suggestion = generateGardenSuggestion(area, drainageStatus, waterproofStatus, irrigationStatus, plantHealth);

    // 判断风险等级
    const riskLevel = determineGardenRiskLevel(drainageStatus, waterproofStatus, irrigationStatus, climateWarning);

    // 生成报修编号
    let repairId = '';
    if (riskLevel === '紧急' || riskLevel === '高') {
      repairId = generateRepairId();
    }

    const rowData = [
      timestamp,
      maintainer,
      area,
      maintenanceType,
      checkList,
      drainageStatus,
      waterproofStatus,
      irrigationStatus,
      plantHealth,
      treeSupport,
      photoLink,
      season,
      climateWarning,
      suggestion,
      riskLevel,
      repairId
    ];

    appendRowToSheet(CONFIG.SHEETS.GARDEN_MAINTENANCE, rowData);

    const sheet = getSheet(CONFIG.SHEETS.GARDEN_MAINTENANCE);
    const lastRow = sheet.getLastRow();
    setRiskColor(CONFIG.SHEETS.GARDEN_MAINTENANCE, lastRow, 15, riskLevel);

    // 高风险通知
    if (riskLevel === '紧急' || riskLevel === '高') {
      createRepairTicket(repairId, timestamp, maintainer, area, `植栽维护-${maintenanceType}`, riskLevel, suggestion, photoLink);
      sendGardenEmergencyNotification(area, drainageStatus, waterproofStatus, photoLink, maintainer);
    }

    // 颱風季特别警示
    if (isTyphoonSeason() && (drainageStatus === '严重堵塞' || waterproofStatus === '严重龟裂')) {
      sendTyphoonSeasonWarning(area, drainageStatus, waterproofStatus);
    }

    Logger.log('植栽维护表处理完成');

  } catch (error) {
    Logger.log('植栽维护表处理错误: ' + error.toString());
    sendErrorNotification(error);
  }
}

/**
 * 判断风险等级
 */
function determineRiskLevel(area, checkItem, result, description, photoLink) {
  const desc = (description || '').toLowerCase();
  const item = (checkItem || '').toLowerCase();

  // 检查紧急关键字
  for (let keyword of CONFIG.RISK_KEYWORDS.EMERGENCY) {
    if (desc.includes(keyword) || item.includes(keyword)) {
      return '紧急';
    }
  }

  // 6F空中花园防水问题 = 高风险
  if (area === '6F空中花园' && (item.includes('防水') || desc.includes('防水'))) {
    if (desc.includes('裂缝') || desc.includes('龟裂')) {
      return '高';
    }
  }

  // 有照片上传 + 异常 = 提高风险等级
  if (photoLink && result === '异常') {
    // 检查高风险关键字
    for (let keyword of CONFIG.RISK_KEYWORDS.HIGH) {
      if (desc.includes(keyword) || item.includes(keyword)) {
        return '高';
      }
    }
    return '中';
  }

  // 检查高风险关键字
  for (let keyword of CONFIG.RISK_KEYWORDS.HIGH) {
    if (desc.includes(keyword) || item.includes(keyword)) {
      return '高';
    }
  }

  // 检查中风险关键字
  for (let keyword of CONFIG.RISK_KEYWORDS.MEDIUM) {
    if (desc.includes(keyword) || item.includes(keyword)) {
      return '中';
    }
  }

  // 异常但无特殊关键字
  if (result === '异常' || result === '需追踪') {
    return '中';
  }

  return '低';
}

/**
 * 判断花园区风险等级
 */
function determineGardenRiskLevel(drainageStatus, waterproofStatus, irrigationStatus, climateWarning) {
  // 严重堵塞或严重龟裂 = 紧急
  if (drainageStatus === '严重堵塞' || waterproofStatus === '严重龟裂') {
    return '紧急';
  }

  // 颱風季 + 部分堵塞 = 高风险
  if (climateWarning === '颱風季' && drainageStatus === '部分堵塞') {
    return '高';
  }

  // 防水层轻微裂缝 = 高风险
  if (waterproofStatus === '轻微裂缝') {
    return '高';
  }

  // 灌溉系统完全故障 = 中风险
  if (irrigationStatus === '完全故障') {
    return '中';
  }

  // 部分堵塞或部分故障 = 中风险
  if (drainageStatus === '部分堵塞' || irrigationStatus === '部分故障') {
    return '中';
  }

  return '低';
}

/**
 * 生成后续处理建议
 */
function generateFollowUpSuggestion(riskLevel, area, checkItem, description) {
  let suggestion = '';

  if (riskLevel === '紧急') {
    suggestion = '【紧急】立即派员处理，必要时暂停该区域使用。';
  } else if (riskLevel === '高') {
    suggestion = '【高优先】24小时内安排专业人员检修。';
  } else if (riskLevel === '中') {
    suggestion = '3个工作日内安排检修，持续观察。';
  } else {
    suggestion = '列入例行维护计划。';
  }

  // 针对特定区域的建议
  if (area === '6F空中花园' && checkItem.includes('防水')) {
    suggestion += ' 建议同时检查5F营业及后勤单位天花板是否有渗水迹象。';
  }

  if (area === '5F营业及后勤单位' && description.includes('渗水')) {
    suggestion += ' 建议立即检查6F空中花园防水层与排水系统。';
  }

  return suggestion;
}

/**
 * 生成花园维护建议
 */
function generateGardenSuggestion(area, drainageStatus, waterproofStatus, irrigationStatus, plantHealth) {
  let suggestions = [];

  if (drainageStatus === '严重堵塞') {
    suggestions.push('立即清理排水系统，防止积水造成防水层压力');
  } else if (drainageStatus === '部分堵塞') {
    suggestions.push('安排排水清淤作业');
  }

  if (waterproofStatus === '严重龟裂') {
    suggestions.push('紧急评估是否需要全面防水翻新');
  } else if (waterproofStatus === '轻微裂缝') {
    suggestions.push('进行防水层修补，避免扩大');
  }

  if (irrigationStatus === '完全故障') {
    suggestions.push('检修灌溉系统，避免植栽枯萎');
  }

  if (plantHealth === '需更换') {
    suggestions.push('评估植栽根系是否影响防水层');
  }

  if (area === '6F空中花园' && isTyphoonSeason()) {
    suggestions.push('【颱風季】建议加强排水检查频率');
  }

  return suggestions.join('；') || '持续维护，保持良好状态';
}

/**
 * 创建报修单
 */
function createRepairTicket(repairId, date, reporter, area, issue, riskLevel, description, photoLink) {
  const problemType = classifyProblemType(issue, description);

  const rowData = [
    repairId,
    date,
    reporter,
    area,
    problemType,
    riskLevel,
    description,
    photoLink,
    '',  // 指派人员
    '',  // 预计完成日
    '',  // 实际完成日
    '待处理',
    0,   // 修缮成本
    '',  // 修缮方式
    '',  // 效果验证
    0    // 复发次数
  ];

  appendRowToSheet(CONFIG.SHEETS.REPAIR_TRACKING, rowData);

  const sheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  const lastRow = sheet.getLastRow();
  setRiskColor(CONFIG.SHEETS.REPAIR_TRACKING, lastRow, 6, riskLevel);

  Logger.log(`创建报修单: ${repairId}`);
}

/**
 * 分类问题类型
 */
function classifyProblemType(issue, description) {
  const text = (issue + ' ' + description).toLowerCase();

  if (text.includes('渗') || text.includes('漏') || text.includes('水')) {
    return '渗漏水';
  }
  if (text.includes('设备') || text.includes('故障') || text.includes('损坏')) {
    return '设备故障';
  }
  if (text.includes('植栽') || text.includes('树木') || text.includes('花园')) {
    return '植栽问题';
  }
  if (text.includes('结构') || text.includes('裂缝') || text.includes('龟裂')) {
    return '结构问题';
  }

  return '其他';
}

/**
 * 生成报修编号
 */
function generateRepairId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const time = String(now.getHours()).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');

  return `R${year}${month}${day}-${time}${random}`;
}

/**
 * 判断是否为防水问题
 */
function isWaterproofIssue(checkItem, description) {
  const text = (checkItem + ' ' + description).toLowerCase();
  return text.includes('防水') || text.includes('渗') || text.includes('漏');
}

/**
 * 判断是否为水损
 */
function isWaterDamage(description) {
  const text = description.toLowerCase();
  return text.includes('渗水') || text.includes('漏水') || text.includes('水渍') || text.includes('潮湿');
}
