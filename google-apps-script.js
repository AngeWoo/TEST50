/**
 * 問卷回饋系統 - Google Apps Script 後端
 * 
 * 使用說明：
 * 1. 開啟 Google Sheets，建立新的試算表
 * 2. 點選「擴充功能」→「Apps Script」
 * 3. 將此程式碼貼上，取代原有內容
 * 4. 儲存後，點選「部署」→「新增部署作業」
 * 5. 選擇「網頁應用程式」
 *    - 執行身分：我
 *    - 誰可以存取：所有人
 * 6. 點選「部署」，複製網址貼到前端 HTML 的 SCRIPT_URL
 * 
 * 工作表結構：
 * - 「題目」工作表：A1, A2, A3... 放置問題內容
 * - 「問卷回覆」工作表：自動建立，存放回覆資料
 */

// 取得簡單時間格式 (例如: 1/7 21:03)
function getSimpleTimestamp() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const hour = String(now.getHours()).padStart(2, '0');
  const minute = String(now.getMinutes()).padStart(2, '0');
  return month + '/' + day + ' ' + hour + ':' + minute;
}

// 取得回覆工作表
function getResponseSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('問卷回覆');
  
  // 如果工作表不存在，建立它並設定標題
  if (!sheet) {
    sheet = ss.insertSheet('問卷回覆');
    sheet.appendRow(['時間戳記', '用戶帳號', '問題1', '問題2', '問題3']);
    
    // 設定標題樣式
    const headerRange = sheet.getRange(1, 1, 1, 5);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#667eea');
    headerRange.setFontColor('white');
    
    // 設定欄寬
    sheet.setColumnWidth(1, 180);
    sheet.setColumnWidth(2, 150);
    sheet.setColumnWidth(3, 300);
    sheet.setColumnWidth(4, 300);
    sheet.setColumnWidth(5, 300);
    
    // 凍結標題列
    sheet.setFrozenRows(1);
  }
  
  return sheet;
}

// 取得題目工作表
function getQuestionsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('題目');
  
  // 如果工作表不存在，建立它並設定預設題目
  if (!sheet) {
    sheet = ss.insertSheet('題目');
    sheet.getRange('A1').setValue('您對我們的服務整體滿意度如何？請說明原因。');
    sheet.getRange('A2').setValue('您認為我們的服務有哪些需要改進的地方？');
    sheet.getRange('A3').setValue('您是否願意推薦我們的服務給其他人？為什麼？');
    
    // 設定欄寬
    sheet.setColumnWidth(1, 500);
    
    // 加入說明
    sheet.getRange('B1').setValue('← 請在 A 欄輸入題目，A1 為第一題，A2 為第二題，依此類推');
    sheet.getRange('B1').setFontColor('#999999');
  }
  
  return sheet;
}

// 讀取題目
function getQuestions() {
  try {
    const sheet = getQuestionsSheet();
    const lastRow = sheet.getLastRow();
    const data = lastRow > 0 ? sheet.getRange(1, 1, lastRow, 1).getValues() : [];
    
    const questions = [];
    for (let i = 0; i < data.length; i++) {
      if (data[i][0] && String(data[i][0]).trim()) {
        questions.push(String(data[i][0]).trim());
      }
    }
    
    // 如果沒有題目，回傳預設題目
    if (questions.length === 0) {
      questions.push('您對我們的服務整體滿意度如何？請說明原因。');
      questions.push('您認為我們的服務有哪些需要改進的地方？');
      questions.push('您是否願意推薦我們的服務給其他人？為什麼？');
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      questions: questions
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 處理 GET 請求（獲取資料）
function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'getData') {
    return getData();
  }
  
  if (action === 'getQuestions') {
    return getQuestions();
  }
  
  // 預設回傳
  return ContentService.createTextOutput(JSON.stringify({
    success: false,
    error: '無效的請求'
  })).setMimeType(ContentService.MimeType.JSON);
}

// 處理 POST 請求（提交資料）
function doPost(e) {
  try {
    let data;
    
    // 嘗試解析 JSON
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else {
      throw new Error('無效的請求資料');
    }
    
    if (data.action === 'submit') {
      return submitSurvey(data);
    }

    if (data.action === 'saveQuestions') {
      return saveQuestionsToSheet(data.questions);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: '無效的動作'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 提交問卷
function submitSurvey(data) {
  try {
    const sheet = getResponseSheet();
    
    // 取得時間戳記（簡單格式）
    const timestamp = data.timestamp || getSimpleTimestamp();
    
    // 建立資料列（支援動態題數）
    const row = [timestamp, data.username || '匿名'];
    
    // 加入各題答案
    for (let i = 1; i <= 50; i++) {
      if (data['q' + i] !== undefined) {
        row.push(data['q' + i]);
      }
    }
    
    // 確保標題列有足夠的欄位
    const headerRow = sheet.getRange(1, 1, 1, row.length).getValues()[0];
    for (let i = headerRow.length; i < row.length; i++) {
      sheet.getRange(1, i + 1).setValue('問題' + (i - 1));
    }
    
    // 寫入資料
    sheet.appendRow(row);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: '問卷已成功提交'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 獲取所有資料（包含題目）
function getData() {
  try {
    const responseSheet = getResponseSheet();
    const questionSheet = getQuestionsSheet();
    
    // 讀取題目
    const lastQRow = questionSheet.getLastRow();
    const questionData = lastQRow > 0 ? questionSheet.getRange(1, 1, lastQRow, 1).getValues() : [];
    const questions = [];
    for (let i = 0; i < questionData.length; i++) {
      if (questionData[i][0] && String(questionData[i][0]).trim()) {
        questions.push(String(questionData[i][0]).trim());
      }
    }
    
    // 如果沒有題目，使用預設題目
    if (questions.length === 0) {
      questions.push('您對我們的服務整體滿意度如何？請說明原因。');
      questions.push('您認為我們的服務有哪些需要改進的地方？');
      questions.push('您是否願意推薦我們的服務給其他人？為什麼？');
    }
    
    // 讀取回覆
    const data = responseSheet.getDataRange().getValues();
    
    // 跳過標題列，轉換為物件陣列
    const responses = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[0] || row[1]) {  // 確保有資料
        const response = {
          timestamp: row[0] ? row[0].toString() : '',
          username: row[1] || '匿名'
        };
        
        // 動態加入各題答案
        for (let j = 0; j < questions.length; j++) {
          response['q' + (j + 1)] = row[j + 2] || '';
        }
        
        responses.push(response);
      }
    }
    
    // 按時間倒序排列（最新的在前面）
    responses.reverse();
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      questions: questions,
      data: responses,
      total: responses.length
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 儲存題目 (給 admin.html 用)
function saveQuestionsToSheet(questions) {
  try {
    const sheet = getQuestionsSheet();
    // 清除舊題目 (清除 A 欄內容)
    sheet.getRange('A:A').clearContent();
    
    if (questions && questions.length > 0) {
      // 轉換為二維陣列 [[q1], [q2], ...] 以便寫入
      const values = questions.map(q => [q]);
      sheet.getRange(1, 1, values.length, 1).setValues(values);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: '題目已更新'
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.message
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 測試函數（可在編輯器中執行測試）
function testSubmit() {
  const testData = {
    action: 'submit',
    username: '測試用戶',
    q1: '非常滿意，服務很好',
    q2: '希望能加快回應速度',
    q3: '會推薦，因為很專業',
    timestamp: getSimpleTimestamp()
  };
  
  const result = submitSurvey(testData);
  Logger.log(result.getContent());
}

function testGetData() {
  const result = getData();
  Logger.log(result.getContent());
}

function testGetQuestions() {
  const result = getQuestions();
  Logger.log(result.getContent());
}
