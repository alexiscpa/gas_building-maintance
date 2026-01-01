/**
 * 系统配置文件
 * 存储所有系统配置参数
 */

// ===== 基本配置 =====
const CONFIG = {
  // Google Sheets ID（部署后需要填入）
  SPREADSHEET_ID: '1XZCO9lo25mC2fVIlBhgdf6kXWekl2z8cJQ7fRDuGXB4', // 大楼维护管理系统

  // 工作表名称
  SHEETS: {
    ROUTINE_INSPECTION: '例行检点表',
    GARDEN_MAINTENANCE: '植栽维护表',
    REPAIR_TRACKING: '修缮追踪表',
    AREA_STATISTICS: '区域统计表'
  },

  // 通知邮箱（请修改为实际邮箱）
  NOTIFICATION: {
    ADMIN_EMAIL: 'admin@yourcompany.com',  // 管理部主管
    MAINTENANCE_EMAIL: 'maintenance@yourcompany.com',  // 修缮组
    GARDEN_EMAIL: 'garden@yourcompany.com',  // 园艺组
    CC_EMAILS: []  // 副本邮箱
  },

  // 风险等级关键字
  RISK_KEYWORDS: {
    EMERGENCY: ['渗漏水', '漏水', '淹水', '结构裂缝', '严重龟裂', '倒塌'],
    HIGH: ['防水层裂缝', '排水堵塞', '设备故障', '严重', '紧急', '危险'],
    MEDIUM: ['部分故障', '松动', '需修复', '异常'],
    LOW: ['正常', '良好', '无异常']
  },

  // 检查区域配置
  AREAS: {
    'B1工厂': {
      category: '工厂区',
      floors: ['B1'],
      checkItems: ['消防设备', '电力系统', '空调系统', '照明设备', '结构安全']
    },
    '2F工厂': {
      category: '工厂区',
      floors: ['2F'],
      checkItems: ['消防设备', '电力系统', '空调系统', '照明设备', '结构安全']
    },
    '1F自动仓储': {
      category: '仓储区',
      floors: ['1F'],
      checkItems: ['自动化设备', '消防系统', '温湿度控制', '照明设备', '电力系统']
    },
    'B2停车场': {
      category: '停车场',
      floors: ['B2'],
      checkItems: ['照明设备', '排水系统', '消防设备', '通风系统', '车位标线']
    },
    '3F研发单位': {
      category: '办公区',
      floors: ['3F'],
      checkItems: ['空调系统', '照明设备', '消防设备', '电力系统', '网络设备', '办公家具安全', '天花板/墙面渗水检查'],
      waterRisk: true  // 位于空中花园下方
    },
    '4F研发单位': {
      category: '办公区',
      floors: ['4F'],
      checkItems: ['空调系统', '照明设备', '消防设备', '电力系统', '网络设备', '办公家具安全']
    },
    '5F营业及后勤单位': {
      category: '办公区',
      floors: ['5F'],
      checkItems: ['空调系统', '照明设备', '消防设备', '电力系统', '给排水系统', '天花板/墙面渗水检查'],
      waterRisk: true  // 位于空中花园正下方，重点监控
    },
    '6F公共设施': {
      category: '公共区',
      floors: ['6F'],
      checkItems: ['空调系统', '照明设备', '消防设备', '给排水系统']
    },
    '1F外部庭园': {
      category: '花园区',
      floors: ['1F'],
      isGarden: true,
      checkItems: ['排水口清淤', '自动灌溉系统', '植栽健康状况', '景观照明', '步道安全', '防水层检查']
    },
    '6F空中花园': {
      category: '花园区',
      floors: ['6F'],
      isGarden: true,
      criticalWaterproofing: true,  // 关键防水区域
      checkItems: [
        '屋顶防水层状况',
        '排水系统（落水头、排水沟）',
        '自动灌溉系统',
        '植栽健康度',
        '树木支架稳固性',
        '高大乔木修剪需求',
        '蓄水层排水功能',
        '承重结构检查',
        '排水口落叶清淤',
        '防水接缝检查'
      ]
    }
  },

  // 花园专属检查清单
  GARDEN_CHECKLIST: [
    '排水口落叶清淤',
    '防水层裂缝检查',
    '自动灌溉系统测试',
    '树木支架稳固度',
    '高大乔木修剪需求',
    '屋顶排水沟清理',
    '防水接缝检查',
    '植栽根系侵入检查',
    '蓄水层排水功能',
    '落水头通畅度'
  ],

  // 季节性任务配置
  SEASONAL_TASKS: {
    TYPHOON_CHECK: {
      name: '颱風季前检查',
      months: [4, 5],  // 4月底、5月初
      days: [25, 1],   // 4/25 和 5/1
      areas: ['6F空中花园'],
      tasks: [
        '排水系统全面检查',
        '高大乔木修剪',
        '树木支架加固',
        '屋顶排水沟清理',
        '落水头通畅度测试',
        '防水层完整性检查'
      ]
    },
    RAINY_SEASON: {
      name: '梅雨季前检查',
      months: [5],
      days: [1],
      areas: ['6F空中花园', '5F营业及后勤单位', '3F研发单位'],
      tasks: [
        '所有防水层检查',
        '排水系统疏通',
        '地下室防水检查',
        '楼下天花板渗水检查'
      ]
    },
    SUMMER_HOT: {
      name: '夏季高温期检查',
      months: [7, 8],
      days: [1, 1],
      areas: ['1F外部庭园', '6F空中花园'],
      tasks: [
        '灌溉系统检查',
        '植栽健康度评估',
        '水源供应检查'
      ]
    },
    WINTER_COLD: {
      name: '冬季寒流前检查',
      months: [11],
      days: [15],
      areas: ['所有区域'],
      tasks: [
        '管线防冻检查',
        '植栽防寒措施',
        '设备保温检查'
      ]
    }
  },

  // 修缮频率阈值（用于判断是否需要全面改善）
  REPAIR_THRESHOLD: {
    MONTHLY_COUNT: 3,  // 单月同区域报修超过3次
    QUARTERLY_COUNT: 8,  // 单季同区域报修超过8次
    WATERPROOF_COUNT: 2  // 防水相关问题单月超过2次
  }
};

/**
 * 获取当前季节
 */
function getCurrentSeason() {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return '春季';
  if (month >= 6 && month <= 8) return '夏季';
  if (month >= 9 && month <= 11) return '秋季';
  return '冬季';
}

/**
 * 判断是否为颱風季节
 */
function isTyphoonSeason() {
  const month = new Date().getMonth() + 1;
  return month >= 5 && month <= 9;
}

/**
 * 获取气候警示
 */
function getClimateWarning() {
  const month = new Date().getMonth() + 1;
  if (month >= 5 && month <= 9) return '颱風季';
  if (month >= 5 && month <= 6) return '梅雨季';
  if (month >= 11 || month <= 2) return '寒流期';
  if (month >= 7 && month <= 8) return '高温期';
  return '正常';
}
