/**
 * 季节性预警系统
 * 使用 Time-driven Trigger 自动发送季节性维护提醒
 */

/**
 * 每日检查是否需要发送季节性预警
 * 建议设置为每天早上 8:00 执行
 */
function checkSeasonalWarnings() {
  const today = new Date();
  const month = today.getMonth() + 1;  // 1-12
  const day = today.getDate();

  Logger.log(`执行季节性检查: ${month}/${day}`);

  // 检查颱風季前检查 (4/25 和 5/1)
  if ((month === 4 && day === 25) || (month === 5 && day === 1)) {
    sendTyphoonSeasonPreCheck();
  }

  // 梅雨季前检查 (5/1)
  if (month === 5 && day === 1) {
    sendRainySeasonPreCheck();
  }

  // 夏季高温期检查 (7/1 和 8/1)
  if ((month === 7 && day === 1) || (month === 8 && day === 1)) {
    sendSummerHotSeasonCheck();
  }

  // 冬季寒流前检查 (11/15)
  if (month === 11 && day === 15) {
    sendWinterColdSeasonCheck();
  }

  // 每月1日：生成上月统计报表
  if (day === 1) {
    generateMonthlyReport();
  }

  // 每周一：发送每周摘要
  if (today.getDay() === 1) {
    sendWeeklySummary();
  }
}

/**
 * 颱風季前检查提醒
 */
function sendTyphoonSeasonPreCheck() {
  const subject = '【季节性维护】颱風季前检查提醒 - 6F空中花园';

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #5e35b1; color: white; padding: 20px; border-radius: 5px;">
      <h2>🌀 颱風季前检查提醒</h2>
      <p style="font-size: 16px;">颱風季节即将来临（5-9月），请务必完成以下检查项目</p>
    </div>

    <div style="padding: 20px; background-color: #f5f5f5; margin-top: 10px;">
      <h3>🎯 重点检查区域：6F 空中花园</h3>

      <div style="background-color: #ffffff; padding: 15px; margin-top: 15px; border-left: 4px solid #5e35b1;">
        <h4>必检项目清单：</h4>
        <ol style="line-height: 1.8;">
          <li><strong>排水系统全面检查</strong>
            <ul>
              <li>蓄水层排水孔是否通畅</li>
              <li>排水沟清理落叶、土壤淤积</li>
              <li>落水头管径检查与清淤</li>
              <li>排水沟盖板是否牢固</li>
            </ul>
          </li>
          <li><strong>高大乔木管理</strong>
            <ul>
              <li>修剪过高枝干（避免强风吹断）</li>
              <li>检查树木支架稳固度</li>
              <li>清除枯枝、弱枝</li>
              <li>评估是否需要额外支撑</li>
            </ul>
          </li>
          <li><strong>防水层完整性检查</strong>
            <ul>
              <li>检查防水层有无裂缝、起泡</li>
              <li>防水接缝处是否完整</li>
              <li>女儿墙与防水层接合处</li>
            </ul>
          </li>
          <li><strong>固定物检查</strong>
            <ul>
              <li>花盆、装饰物是否固定牢固</li>
              <li>户外家具是否需要移至室内</li>
            </ul>
          </li>
        </ol>
      </div>

      <div style="background-color: #fff3e0; padding: 15px; margin-top: 20px; border-left: 4px solid #ff6f00;">
        <h4>⚠️ 25年屋龄建筑特别提醒</h4>
        <p>由于建筑已有25年历史，防水系统可能老化，颱風季暴雨会造成：</p>
        <ul>
          <li>排水不及时 → 积水压力 → 防水层破裂</li>
          <li>楼下（5F、3F）严重渗水风险</li>
          <li>建议在检查时<strong>特别关注以往曾修补过的区域</strong></li>
        </ul>
      </div>

      <div style="background-color: #e8f5e9; padding: 15px; margin-top: 20px; border-left: 4px solid #4caf50;">
        <h4>✅ 建议行动</h4>
        <ol>
          <li>本周内完成所有检查项目</li>
          <li>发现异常立即安排修缮</li>
          <li>准备颱風来临时的应急措施</li>
          <li>确保相关人员联络畅通</li>
        </ol>
      </div>

      <div style="background-color: #e3f2fd; padding: 15px; margin-top: 20px; border-left: 4px solid #1976d2;">
        <h4>📋 检查回报</h4>
        <p>请使用「植栽/景观专项维护表」回报检查结果。</p>
        <p>若发现任何异常，系统将自动创建报修单并通知相关人员。</p>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #263238; color: white; font-size: 12px;">
      <p>💡 小提示：颱風过后也需要再次检查排水系统，确保无堵塞或损坏</p>
      <p style="margin-top: 10px;">此邮件由大楼维护管理系统自动发送</p>
    </div>
  </body>
</html>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
    cc: CONFIG.NOTIFICATION.MAINTENANCE_EMAIL + ',' + CONFIG.NOTIFICATION.GARDEN_EMAIL,
    subject: subject,
    htmlBody: body
  });

  Logger.log('颱風季前检查提醒已发送');
}

/**
 * 梅雨季前检查提醒
 */
function sendRainySeasonPreCheck() {
  const subject = '【季节性维护】梅雨季前防水检查提醒';

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #0277bd; color: white; padding: 20px; border-radius: 5px;">
      <h2>☔ 梅雨季前防水检查提醒</h2>
      <p>梅雨季节即将来临，请加强防水系统检查</p>
    </div>

    <div style="padding: 20px; background-color: #f5f5f5; margin-top: 10px;">
      <h3>🎯 重点检查区域</h3>

      <div style="background-color: #ffffff; padding: 15px; margin-top: 15px; border-left: 4px solid #0277bd;">
        <h4>1. 6F 空中花园（最高优先级）</h4>
        <ul>
          <li>所有防水层检查（重点：接缝处）</li>
          <li>排水系统疏通</li>
          <li>检查是否有积水死角</li>
        </ul>

        <h4>2. 5F 后勤单位（位于空中花园正下方）</h4>
        <ul>
          <li>天花板渗水检查</li>
          <li>墙面湿气检测</li>
          <li>窗框防水检查</li>
        </ul>

        <h4>3. 3F 研发单位（位于空中花园下方）</h4>
        <ul>
          <li>天花板渗水检查</li>
          <li>墙面防水检查</li>
        </ul>

        <h4>4. B2 停车场</h4>
        <ul>
          <li>地下室防水检查</li>
          <li>排水系统检查</li>
        </ul>

        <h4>5. 1F 外部庭园</h4>
        <ul>
          <li>排水口清淤</li>
          <li>雨水排放路径检查</li>
        </ul>
      </div>

      <div style="background-color: #ffebee; padding: 15px; margin-top: 20px; border-left: 4px solid #d32f2f;">
        <h4>⚠️ 梅雨季风险提示</h4>
        <p>梅雨季特点：<strong>连续降雨、雨量大、持续时间长</strong></p>
        <p>对25年建筑的影响：</p>
        <ul>
          <li>长期潮湿会加速防水材料老化</li>
          <li>微小裂缝会在持续降雨中扩大</li>
          <li>一旦渗水，室内湿气难以排除</li>
        </ul>
      </div>

      <div style="background-color: #e8f5e9; padding: 15px; margin-top: 20px; border-left: 4px solid #4caf50;">
        <h4>✅ 预防措施建议</h4>
        <ol>
          <li>提前修补所有已知的防水瑕疵</li>
          <li>准备除湿设备</li>
          <li>梅雨季期间增加巡查频率</li>
          <li>发现渗水立即处理，不要等雨停</li>
        </ol>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #263238; color: white; font-size: 12px;">
      <p>此邮件由大楼维护管理系统自动发送</p>
    </div>
  </body>
</html>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
    cc: CONFIG.NOTIFICATION.MAINTENANCE_EMAIL,
    subject: subject,
    htmlBody: body
  });

  Logger.log('梅雨季前检查提醒已发送');
}

/**
 * 夏季高温期检查提醒
 */
function sendSummerHotSeasonCheck() {
  const subject = '【季节性维护】夏季高温期植栽维护提醒';

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #ef6c00; color: white; padding: 20px; border-radius: 5px;">
      <h2>☀️ 夏季高温期植栽维护提醒</h2>
    </div>

    <div style="padding: 20px; background-color: #f5f5f5; margin-top: 10px;">
      <h3>🌿 重点维护项目</h3>

      <div style="background-color: #ffffff; padding: 15px; margin-top: 15px;">
        <h4>1. 灌溉系统检查（6F空中花园、1F外部庭园）</h4>
        <ul>
          <li>自动灌溉系统功能测试</li>
          <li>喷头是否正常运作</li>
          <li>检查是否有漏水</li>
          <li>评估灌溉时间是否需要调整</li>
        </ul>

        <h4>2. 植栽健康度评估</h4>
        <ul>
          <li>检查叶片是否有枯黄、焦边</li>
          <li>土壤湿度是否适当</li>
          <li>是否需要增加遮阴</li>
        </ul>

        <h4>3. 水源供应检查</h4>
        <ul>
          <li>确保水源充足</li>
          <li>水压是否正常</li>
        </ul>
      </div>

      <div style="background-color: #fff3e0; padding: 15px; margin-top: 20px;">
        <h4>⚠️ 注意事项</h4>
        <ul>
          <li>高温期间植物需水量增加</li>
          <li>但要避免<strong>过度灌溉</strong>造成积水</li>
          <li>积水 + 高温 = 防水层加速老化</li>
        </ul>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #263238; color: white; font-size: 12px;">
      <p>此邮件由大楼维护管理系统自动发送</p>
    </div>
  </body>
</html>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
    cc: CONFIG.NOTIFICATION.GARDEN_EMAIL,
    subject: subject,
    htmlBody: body
  });

  Logger.log('夏季高温期检查提醒已发送');
}

/**
 * 冬季寒流前检查提醒
 */
function sendWinterColdSeasonCheck() {
  const subject = '【季节性维护】冬季寒流前检查提醒';

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #1565c0; color: white; padding: 20px; border-radius: 5px;">
      <h2>❄️ 冬季寒流前检查提醒</h2>
    </div>

    <div style="padding: 20px; background-color: #f5f5f5; margin-top: 10px;">
      <h3>🎯 检查项目</h3>

      <div style="background-color: #ffffff; padding: 15px; margin-top: 15px;">
        <h4>1. 管线防冻检查（所有区域）</h4>
        <ul>
          <li>露天管线是否需要保温</li>
          <li>灌溉系统管线防冻</li>
          <li>给水管线检查</li>
        </ul>

        <h4>2. 植栽防寒措施</h4>
        <ul>
          <li>评估是否需要防寒措施</li>
          <li>移除枯枝防止寒害</li>
        </ul>

        <h4>3. 设备保温检查</h4>
        <ul>
          <li>室外设备保温</li>
          <li>空调系统检查</li>
        </ul>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #263238; color: white; font-size: 12px;">
      <p>此邮件由大楼维护管理系统自动发送</p>
    </div>
  </body>
</html>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
    cc: CONFIG.NOTIFICATION.MAINTENANCE_EMAIL,
    subject: subject,
    htmlBody: body
  });

  Logger.log('冬季寒流前检查提醒已发送');
}

/**
 * 发送每周摘要
 */
function sendWeeklySummary() {
  const today = new Date();
  const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const repairSheet = getSheet(CONFIG.SHEETS.REPAIR_TRACKING);
  if (!repairSheet) return;

  const data = repairSheet.getDataRange().getValues();

  let pending = 0;
  let inProgress = 0;
  let completed = 0;
  let delayed = 0;

  for (let i = 1; i < data.length; i++) {
    const reportDate = new Date(data[i][1]);
    if (reportDate >= oneWeekAgo) {
      const status = data[i][11];
      if (status === '待处理') pending++;
      else if (status === '处理中') inProgress++;
      else if (status === '已完成') completed++;
      else if (status === '延期') delayed++;
    }
  }

  const subject = `【每周摘要】维护系统周报 - ${Utilities.formatDate(today, 'Asia/Taipei', 'yyyy/MM/dd')}`;

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #37474f; color: white; padding: 20px; border-radius: 5px;">
      <h2>📊 本周维护摘要</h2>
      <p>${Utilities.formatDate(oneWeekAgo, 'Asia/Taipei', 'yyyy/MM/dd')} - ${Utilities.formatDate(today, 'Asia/Taipei', 'yyyy/MM/dd')}</p>
    </div>

    <div style="padding: 20px; background-color: #f5f5f5; margin-top: 10px;">
      <h3>报修统计</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; background-color: #ffebee;"><strong>待处理</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-size: 24px; color: #d32f2f;">${pending}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; background-color: #fff3e0;"><strong>处理中</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-size: 24px; color: #ff6f00;">${inProgress}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; background-color: #e8f5e9;"><strong>已完成</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-size: 24px; color: #4caf50;">${completed}</td>
        </tr>
        <tr>
          <td style="padding: 10px; border: 1px solid #ddd; background-color: #fce4ec;"><strong>延期</strong></td>
          <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-size: 24px; color: #c2185b;">${delayed}</td>
        </tr>
      </table>

      ${pending > 5 ? `
      <div style="margin-top: 20px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107;">
        <strong>⚠️ 提醒：</strong>待处理案件较多，请尽快安排处理。
      </div>
      ` : ''}
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #263238; color: white; font-size: 12px;">
      <p>此邮件由大楼维护管理系统自动发送</p>
    </div>
  </body>
</html>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
    subject: subject,
    htmlBody: body
  });

  Logger.log('每周摘要已发送');
}
