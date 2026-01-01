/**
 * Web App 模块
 * 提供网页展示界面
 */

/**
 * 处理 GET 请求 - 显示网页
 */
function doGet(e) {
  // 返回可输入版本的 HTML 页面
  return HtmlService.createHtmlOutputFromFile('IndexWithInput')
    .setTitle('大楼维护管理系统')
    .setFaviconUrl('https://cdn-icons-png.flaticon.com/512/3176/3176376.png')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * 处理 POST 请求 - 提交数据
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // 根据类型处理不同的提交
    if (data.type === 'routine') {
      return submitRoutineInspection(data);
    } else if (data.type === 'garden') {
      return submitGardenMaintenance(data);
    }

    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: '未知的提交类型'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('POST 错误: ' + error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: '提交失败: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 提交例行检点数据
 */
function submitRoutineInspection(data) {
  try {
    // 模拟表单提交事件
    const formData = {
      values: [
        new Date(),                    // 时间戳记
        data.userName,                 // 检查人员（来自登录）
        data.area,                     // 检查区域
        data.checkItem,                // 检查项目
        data.result,                   // 检查结果
        data.description || '',        // 异常描述
        data.photoLink || ''           // 照片连结
      ]
    };

    // 调用原有的表单处理函数
    onRoutineInspectionSubmit(formData);

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: '提交成功！数据已记录。'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('提交例行检点错误: ' + error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: '提交失败: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 提交植栽维护数据
 */
function submitGardenMaintenance(data) {
  try {
    const formData = {
      values: [
        new Date(),
        data.userName,
        data.area,
        data.maintenanceType,
        data.checkList || '',
        data.drainageStatus,
        data.waterproofStatus,
        data.irrigationStatus,
        data.plantHealth,
        data.treeSupport,
        data.photoLink || ''
      ]
    };

    onGardenMaintenanceSubmit(formData);

    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: '提交成功！维护记录已保存。'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('提交植栽维护错误: ' + error);
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: '提交失败: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 从网页提交表单数据（给 HTML 调用）
 */
function submitFormData(data) {
  try {
    if (data.type === 'routine') {
      const formData = {
        values: [
          new Date(),
          data.userName,
          data.area,
          data.checkItem,
          data.result,
          data.description || '',
          data.photoLink || ''
        ]
      };

      onRoutineInspectionSubmit(formData);
      return {
        success: true,
        message: '例行检点提交成功！数据已记录并自动处理。'
      };

    } else if (data.type === 'garden') {
      const formData = {
        values: [
          new Date(),
          data.userName,
          data.area,
          data.maintenanceType,
          '',  // 检查项目清单
          data.drainageStatus,
          data.waterproofStatus,
          data.irrigationStatus,
          data.plantHealth,
          data.treeSupport,
          data.photoLink || ''
        ]
      };

      onGardenMaintenanceSubmit(formData);
      return {
        success: true,
        message: '植栽维护提交成功！维护记录已保存。'
      };
    }

    return {
      success: false,
      message: '未知的表单类型'
    };

  } catch (error) {
    Logger.log('提交表单错误: ' + error);
    return {
      success: false,
      message: '提交失败: ' + error.toString()
    };
  }
}

/**
 * 获取例行检点数据
 */
function getRoutineInspectionData(days = 30) {
  const sheet = getSheet(CONFIG.SHEETS.ROUTINE_INSPECTION);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const records = [];

  // 计算日期范围
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const timestamp = new Date(row[0]);

    // 只返回指定天数内的数据
    if (timestamp >= cutoffDate) {
      records.push({
        timestamp: Utilities.formatDate(timestamp, 'Asia/Taipei', 'yyyy/MM/dd HH:mm'),
        inspector: row[1],
        area: row[2],
        checkItem: row[3],
        result: row[4],
        description: row[5],
        riskLevel: row[6],
        photoLink: row[7],
        followUp: row[8],
        isRepaired: row[9],
        repairDate: row[10] ? Utilities.formatDate(new Date(row[10]), 'Asia/Taipei', 'yyyy/MM/dd') : '',
        repairId: row[11]
      });
    }
  }

  // 按时间倒序排列（最新的在前）
  records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return records;
}

/**
 * 获取植栽维护数据
 */
function getGardenMaintenanceData(days = 30) {
  const sheet = getSheet(CONFIG.SHEETS.GARDEN_MAINTENANCE);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  const records = [];

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const timestamp = new Date(row[0]);

    if (timestamp >= cutoffDate) {
      records.push({
        timestamp: Utilities.formatDate(timestamp, 'Asia/Taipei', 'yyyy/MM/dd HH:mm'),
        maintainer: row[1],
        area: row[2],
        maintenanceType: row[3],
        checkList: row[4],
        drainageStatus: row[5],
        waterproofStatus: row[6],
        irrigationStatus: row[7],
        plantHealth: row[8],
        treeSupport: row[9],
        photoLink: row[10],
        season: row[11],
        climateWarning: row[12],
        suggestion: row[13],
        riskLevel: row[14],
        repairId: row[15]
      });
    }
  }

  records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return records;
}

/**
 * 获取修缮追踪数据
 */
function getRepairTrackingData(status = 'all') {
  const sheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  if (!sheet) return [];

  const data = sheet.getDataRange().getValues();
  const records = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const repairStatus = row[11];

    // 根据状态筛选
    if (status === 'all' || status === repairStatus) {
      records.push({
        repairId: row[0],
        reportDate: row[1] ? Utilities.formatDate(new Date(row[1]), 'Asia/Taipei', 'yyyy/MM/dd') : '',
        reporter: row[2],
        area: row[3],
        problemType: row[4],
        riskLevel: row[5],
        description: row[6],
        photoLink: row[7],
        assignee: row[8],
        expectedDate: row[9] ? Utilities.formatDate(new Date(row[9]), 'Asia/Taipei', 'yyyy/MM/dd') : '',
        actualDate: row[10] ? Utilities.formatDate(new Date(row[10]), 'Asia/Taipei', 'yyyy/MM/dd') : '',
        status: row[11],
        cost: row[12],
        method: row[13],
        verification: row[14],
        recurrenceCount: row[15]
      });
    }
  }

  // 按报修日期倒序
  records.sort((a, b) => new Date(b.reportDate) - new Date(a.reportDate));

  return records;
}

/**
 * 获取统计摘要
 */
function getDashboardSummary() {
  const routineSheet = getSheet(CONFIG.SHEETS.ROUTINE_INSPECTION);
  const repairSheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);

  if (!routineSheet || !repairSheet) {
    return {
      totalInspections: 0,
      highRiskCount: 0,
      pendingRepairs: 0,
      completedRepairs: 0
    };
  }

  // 统计本月检查次数
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const routineData = routineSheet.getDataRange().getValues();
  let totalInspections = 0;
  let highRiskCount = 0;

  for (let i = 1; i < routineData.length; i++) {
    const timestamp = new Date(routineData[i][0]);
    if (timestamp.getMonth() === thisMonth && timestamp.getFullYear() === thisYear) {
      totalInspections++;
      const risk = routineData[i][6];
      if (risk === '紧急' || risk === '高') {
        highRiskCount++;
      }
    }
  }

  // 统计修缮状态
  const repairData = repairSheet.getDataRange().getValues();
  let pendingRepairs = 0;
  let completedRepairs = 0;

  for (let i = 1; i < repairData.length; i++) {
    const status = repairData[i][11];
    if (status === '待处理' || status === '处理中') {
      pendingRepairs++;
    } else if (status === '已完成') {
      const completeDate = new Date(repairData[i][10]);
      if (completeDate.getMonth() === thisMonth && completeDate.getFullYear() === thisYear) {
        completedRepairs++;
      }
    }
  }

  return {
    totalInspections: totalInspections,
    highRiskCount: highRiskCount,
    pendingRepairs: pendingRepairs,
    completedRepairs: completedRepairs,
    currentMonth: Utilities.formatDate(now, 'Asia/Taipei', 'yyyy年MM月')
  };
}

/**
 * 获取区域列表
 */
function getAreaList() {
  return Object.keys(CONFIG.AREAS);
}

/**
 * 获取6F空中花园最近检查记录
 */
function getRoofGardenLatestChecks(limit = 5) {
  const routineSheet = getSheet(CONFIG.SHEETS.ROUTINE_INSPECTION);
  const gardenSheet = getSheet(CONFIG.SHEETS.GARDEN_MAINTENANCE);

  const records = [];

  // 例行检点
  if (routineSheet) {
    const data = routineSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][2] === '6F空中花园') {
        records.push({
          timestamp: new Date(data[i][0]),
          type: '例行检点',
          item: data[i][3],
          result: data[i][4],
          riskLevel: data[i][6],
          description: data[i][5]
        });
      }
    }
  }

  // 植栽维护
  if (gardenSheet) {
    const data = gardenSheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][2] === '6F空中花园') {
        records.push({
          timestamp: new Date(data[i][0]),
          type: '植栽维护',
          item: data[i][3],
          result: `排水:${data[i][5]} 防水:${data[i][6]}`,
          riskLevel: data[i][14],
          description: data[i][13]
        });
      }
    }
  }

  // 排序并限制数量
  records.sort((a, b) => b.timestamp - a.timestamp);
  const limited = records.slice(0, limit);

  // 格式化日期
  return limited.map(r => ({
    timestamp: Utilities.formatDate(r.timestamp, 'Asia/Taipei', 'MM/dd HH:mm'),
    type: r.type,
    item: r.item,
    result: r.result,
    riskLevel: r.riskLevel,
    description: r.description
  }));
}
