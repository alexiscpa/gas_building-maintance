/**
 * 通知系统模块
 * 负责发送各种类型的通知邮件
 */

/**
 * 发送紧急通知（例行检点）
 */
function sendEmergencyNotification(area, checkItem, riskLevel, description, photoLink, inspector) {
  const subject = `【${riskLevel}风险】${area} - ${checkItem}`;

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: ${riskLevel === '紧急' ? '#ff0000' : '#ff9900'}; color: white; padding: 15px; border-radius: 5px;">
      <h2>🚨 ${riskLevel}风险通知</h2>
    </div>

    <div style="padding: 20px; background-color: #f9f9f9; margin-top: 10px;">
      <h3>检查信息</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>检查区域</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${area}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>检查项目</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${checkItem}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>风险等级</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd; color: ${riskLevel === '紧急' ? 'red' : 'orange'}; font-weight: bold;">${riskLevel}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>异常描述</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${description}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>检查人员</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${inspector}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>检查时间</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${new Date().toLocaleString('zh-TW')}</td>
        </tr>
      </table>

      ${photoLink ? `
      <div style="margin-top: 20px;">
        <h3>现场照片</h3>
        <p><a href="${photoLink}" style="color: #4285f4; text-decoration: none;">📷 查看照片</a></p>
      </div>
      ` : ''}

      <div style="margin-top: 20px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107;">
        <strong>处理建议：</strong><br>
        ${riskLevel === '紧急' ? '立即派员处理，必要时暂停该区域使用。' : '请于24小时内安排专业人员检修。'}
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
      <p>此邮件由大楼维护管理系统自动发送</p>
      <p>如有疑问，请联系管理部</p>
    </div>
  </body>
</html>
  `;

  // 发送给管理部和修缮组
  const recipients = [CONFIG.NOTIFICATION.ADMIN_EMAIL, CONFIG.NOTIFICATION.MAINTENANCE_EMAIL];

  recipients.forEach(email => {
    if (email) {
      MailApp.sendEmail({
        to: email,
        subject: subject,
        htmlBody: body
      });
    }
  });

  Logger.log(`紧急通知已发送: ${subject}`);
}

/**
 * 发送花园紧急通知
 */
function sendGardenEmergencyNotification(area, drainageStatus, waterproofStatus, photoLink, maintainer) {
  const subject = `【花园维护警示】${area} - 需立即处理`;

  const issues = [];
  if (drainageStatus === '严重堵塞') issues.push(`排水系统严重堵塞`);
  if (waterproofStatus === '严重龟裂') issues.push(`防水层严重龟裂`);

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #d32f2f; color: white; padding: 15px; border-radius: 5px;">
      <h2>🌿 花园维护紧急警示</h2>
    </div>

    <div style="padding: 20px; background-color: #f9f9f9; margin-top: 10px;">
      <h3>问题详情</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>维护区域</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${area}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>排水口状态</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd; ${drainageStatus === '严重堵塞' ? 'color: red; font-weight: bold;' : ''}">${drainageStatus}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>防水层状况</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd; ${waterproofStatus === '严重龟裂' ? 'color: red; font-weight: bold;' : ''}">${waterproofStatus}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>维护人员</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${maintainer}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>检查时间</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${new Date().toLocaleString('zh-TW')}</td>
        </tr>
      </table>

      ${photoLink ? `
      <div style="margin-top: 20px;">
        <h3>现场照片</h3>
        <p><a href="${photoLink}" style="color: #4285f4;">📷 查看照片</a></p>
      </div>
      ` : ''}

      <div style="margin-top: 20px; padding: 15px; background-color: #ffebee; border-left: 4px solid #d32f2f;">
        <strong>紧急处理事项：</strong>
        <ul>
          ${issues.map(issue => `<li>${issue}</li>`).join('')}
        </ul>
        <p><strong>建议行动：</strong></p>
        <ol>
          <li>立即清理排水系统</li>
          <li>评估防水层修补需求</li>
          <li>检查楼下（5F）是否有渗水迹象</li>
          ${isTyphoonSeason() ? '<li style="color: red;">【颱風季】加强监测，预防大雨积水</li>' : ''}
        </ol>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
      <p>此邮件由大楼维护管理系统自动发送</p>
    </div>
  </body>
</html>
  `;

  const recipients = [CONFIG.NOTIFICATION.ADMIN_EMAIL, CONFIG.NOTIFICATION.MAINTENANCE_EMAIL, CONFIG.NOTIFICATION.GARDEN_EMAIL];

  recipients.forEach(email => {
    if (email) {
      MailApp.sendEmail({
        to: email,
        subject: subject,
        htmlBody: body
      });
    }
  });

  Logger.log(`花园紧急通知已发送`);
}

/**
 * 发送防水警告
 */
function sendWaterproofWarning(area, checkItem, description, photoLink, inspector) {
  const subject = `【防水警示】${area} - 发现防水问题`;

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #ff6f00; color: white; padding: 15px; border-radius: 5px;">
      <h2>💧 防水系统警示</h2>
    </div>

    <div style="padding: 20px; background-color: #fff3e0; margin-top: 10px; border: 2px solid #ff6f00;">
      <h3>⚠️ 检测到防水相关问题</h3>
      <p><strong>区域：</strong>${area}</p>
      <p><strong>问题：</strong>${checkItem}</p>
      <p><strong>描述：</strong>${description}</p>
      <p><strong>检查人员：</strong>${inspector}</p>

      ${photoLink ? `<p><strong>现场照片：</strong><a href="${photoLink}">查看照片</a></p>` : ''}

      <div style="margin-top: 20px; padding: 15px; background-color: #ffffff; border-left: 4px solid #d32f2f;">
        <h4>🔍 专家建议检查项目（25年大楼空中花园）：</h4>
        <ol>
          <li><strong>防水层完整性：</strong>检查是否有龟裂、起泡、脱落</li>
          <li><strong>排水系统：</strong>确认蓄水层、排水沟、落水头是否通畅</li>
          <li><strong>植栽根系：</strong>检查是否有根系侵入破坏防水层</li>
          <li><strong>楼下检查：</strong>立即检查5F营业及后勤单位天花板是否有渗水痕迹</li>
        </ol>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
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

  Logger.log('防水警告已发送');
}

/**
 * 通知楼下单位检查
 */
function sendFloorBelowWarning(floorArea, issue, description) {
  const subject = `【预防性检查通知】${floorArea} - 请检查天花板`;

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #1976d2; color: white; padding: 15px; border-radius: 5px;">
      <h2>🔍 预防性检查通知</h2>
    </div>

    <div style="padding: 20px; background-color: #e3f2fd; margin-top: 10px;">
      <h3>检查通知</h3>
      <p>由于6F空中花园检测到防水相关问题，请 <strong>${floorArea}</strong> 相关人员检查：</p>
      <ul>
        <li>天花板是否有水渍或湿气</li>
        <li>墙面是否有渗水痕迹</li>
        <li>是否有异常霉味</li>
      </ul>

      <p><strong>楼上问题：</strong>${issue}</p>
      <p><strong>详细描述：</strong>${description}</p>

      <div style="margin-top: 20px; padding: 15px; background-color: #fff9c4; border-left: 4px solid #fbc02d;">
        <strong>注意事项：</strong><br>
        若发现任何渗水迹象，请立即回报管理部，以便及早处理。
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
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

  Logger.log(`楼下检查通知已发送: ${floorArea}`);
}

/**
 * 发送屋顶花园检查请求（当楼下发现渗水）
 */
function sendRoofGardenCheckRequest(reportArea, description) {
  const subject = `【紧急】请立即检查6F空中花园 - ${reportArea}发现渗水`;

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #c62828; color: white; padding: 15px; border-radius: 5px;">
      <h2>🚨 紧急检查请求</h2>
    </div>

    <div style="padding: 20px; background-color: #ffebee; margin-top: 10px; border: 2px solid #c62828;">
      <h3>⚠️ ${reportArea} 发现渗水问题</h3>
      <p><strong>异常描述：</strong>${description}</p>

      <div style="margin-top: 20px; padding: 15px; background-color: #ffffff; border-left: 4px solid #c62828;">
        <h4>需立即检查 6F 空中花园以下项目：</h4>
        <ol>
          <li><strong>防水层：</strong>检查是否有裂缝、龟裂、起泡</li>
          <li><strong>排水系统：</strong>
            <ul>
              <li>蓄水层排水孔是否通畅</li>
              <li>排水沟是否有落叶/土壤淤积</li>
              <li>落水头是否堵塞</li>
            </ul>
          </li>
          <li><strong>植栽区域：</strong>检查是否有根系侵入或过度灌溉</li>
          <li><strong>积水情况：</strong>是否有长期积水区域</li>
        </ol>
      </div>

      <div style="margin-top: 20px; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107;">
        <strong>专家提醒（25年屋龄建筑）：</strong><br>
        楼下出现渗水通常意味着屋顶防水系统已经失效。建议：
        <ul>
          <li>立即进行全面防水检测</li>
          <li>评估是否需要防水层翻新</li>
          <li>在修复前，可能需要采取临时防水措施</li>
        </ul>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
      <p>此邮件由大楼维护管理系统自动发送</p>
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

  Logger.log('屋顶花园检查请求已发送');
}

/**
 * 发送颱風季警告
 */
function sendTyphoonSeasonWarning(area, drainageStatus, waterproofStatus) {
  const subject = `【颱風季警示】${area} - 排水/防水系统异常`;

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #6a1b9a; color: white; padding: 15px; border-radius: 5px;">
      <h2>🌀 颱風季特别警示</h2>
    </div>

    <div style="padding: 20px; background-color: #f3e5f5; margin-top: 10px; border: 2px solid #6a1b9a;">
      <h3>⚠️ 当前为颱風季节（5-9月），发现系统异常</h3>

      <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>区域</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd;">${area}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>排水状态</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd; ${drainageStatus !== '畅通' ? 'color: red; font-weight: bold;' : ''}">${drainageStatus}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; background-color: #f2f2f2;"><strong>防水状况</strong></td>
          <td style="padding: 8px; border: 1px solid #ddd; ${waterproofStatus !== '良好' ? 'color: red; font-weight: bold;' : ''}">${waterproofStatus}</td>
        </tr>
      </table>

      <div style="margin-top: 20px; padding: 15px; background-color: #ffebee; border-left: 4px solid #d32f2f;">
        <h4>🌧️ 颱風季风险提醒：</h4>
        <ul>
          <li>排水系统堵塞可能导致暴雨时大量积水</li>
          <li>积水压力会加速防水层破坏</li>
          <li>高风险导致楼下（5F）严重渗水</li>
          <li>强风可能吹落高大乔木破坏防水层</li>
        </ul>

        <p style="color: #d32f2f; font-weight: bold;">建议在下次颱風来临前完成修复！</p>
      </div>

      <div style="margin-top: 20px; padding: 15px; background-color: #e8f5e9; border-left: 4px solid #4caf50;">
        <h4>✅ 颱風季前必做检查：</h4>
        <ol>
          <li>清理所有排水沟、落水头</li>
          <li>修剪高大乔木</li>
          <li>加固树木支架</li>
          <li>检查防水层完整性</li>
          <li>确保排水系统畅通</li>
        </ol>
      </div>
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
      <p>此邮件由大楼维护管理系统自动发送</p>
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

  Logger.log('颱風季警告已发送');
}

/**
 * 发送错误通知
 */
function sendErrorNotification(error) {
  const subject = '【系统错误】大楼维护管理系统';

  const body = `
    系统处理时发生错误：

    错误信息: ${error.toString()}
    时间: ${new Date().toLocaleString('zh-TW')}

    请检查系统设置。
  `;

  if (CONFIG.NOTIFICATION.ADMIN_EMAIL) {
    MailApp.sendEmail({
      to: CONFIG.NOTIFICATION.ADMIN_EMAIL,
      subject: subject,
      body: body
    });
  }

  Logger.log('错误通知已发送');
}

/**
 * 发送每日摘要（所有异常汇整）
 */
function sendDailySummary() {
  const today = new Date();
  const todayStr = Utilities.formatDate(today, 'Asia/Taipei', 'yyyy-MM-dd');

  // 获取今日所有异常记录
  const routineSheet = getSheet(CONFIG.SHEETS.ROUTINE_INSPECTION);
  const gardenSheet = getSheet(CONFIG.SHEETS.GARDEN_MAINTENANCE);

  if (!routineSheet || !gardenSheet) {
    Logger.log('工作表不存在，无法发送每日摘要');
    return;
  }

  const routineData = routineSheet.getDataRange().getValues();
  const gardenData = gardenSheet.getDataRange().getValues();

  let todayIssues = [];

  // 例行检点
  for (let i = 1; i < routineData.length; i++) {
    const rowDate = new Date(routineData[i][0]);
    const rowDateStr = Utilities.formatDate(rowDate, 'Asia/Taipei', 'yyyy-MM-dd');

    if (rowDateStr === todayStr && (routineData[i][6] === '高' || routineData[i][6] === '紧急')) {
      todayIssues.push({
        type: '例行检点',
        area: routineData[i][2],
        issue: routineData[i][3],
        risk: routineData[i][6],
        description: routineData[i][5]
      });
    }
  }

  // 植栽维护
  for (let i = 1; i < gardenData.length; i++) {
    const rowDate = new Date(gardenData[i][0]);
    const rowDateStr = Utilities.formatDate(rowDate, 'Asia/Taipei', 'yyyy-MM-dd');

    if (rowDateStr === todayStr && (gardenData[i][14] === '高' || gardenData[i][14] === '紧急')) {
      todayIssues.push({
        type: '植栽维护',
        area: gardenData[i][2],
        issue: gardenData[i][3],
        risk: gardenData[i][14],
        description: gardenData[i][13]
      });
    }
  }

  if (todayIssues.length === 0) {
    Logger.log('今日无高风险异常，不发送摘要');
    return;
  }

  // 发送摘要邮件
  const subject = `【每日摘要】${todayStr} - 共 ${todayIssues.length} 项异常`;

  let issuesHtml = '';
  todayIssues.forEach((issue, index) => {
    issuesHtml += `
      <div style="margin-bottom: 15px; padding: 15px; background-color: ${issue.risk === '紧急' ? '#ffebee' : '#fff3e0'}; border-left: 4px solid ${issue.risk === '紧急' ? '#d32f2f' : '#ff6f00'};">
        <h4>${index + 1}. ${issue.area} - ${issue.issue}</h4>
        <p><strong>类型：</strong>${issue.type}</p>
        <p><strong>风险：</strong><span style="color: ${issue.risk === '紧急' ? 'red' : 'orange'}; font-weight: bold;">${issue.risk}</span></p>
        <p><strong>说明：</strong>${issue.description}</p>
      </div>
    `;
  });

  const body = `
<html>
  <body style="font-family: Arial, sans-serif;">
    <div style="background-color: #37474f; color: white; padding: 15px; border-radius: 5px;">
      <h2>📊 每日维护摘要 - ${todayStr}</h2>
    </div>

    <div style="padding: 20px; background-color: #f9f9f9; margin-top: 10px;">
      <h3>今日共发现 ${todayIssues.length} 项高风险异常</h3>
      ${issuesHtml}
    </div>

    <div style="margin-top: 20px; padding: 15px; background-color: #e9ecef; font-size: 12px; color: #666;">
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

  Logger.log(`每日摘要已发送: ${todayIssues.length} 项异常`);
}
