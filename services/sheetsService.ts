
import { GuessRecord } from '../types';

// ============================================================================
// מדריך לחיבור ל-Google Sheets (סנכרון בין מכשירים)
// ============================================================================
// שלב 1: הכנת הגוגל סקריפט
// --------------------------------------------------------
// 1. פתח Google Sheet חדש בדרייב שלך.
// 2. בתפריט העליון: Extensions (תוספים) > Apps Script.
// 3. מחק את כל הקוד שנמצא שם והדבק אך ורק את הקוד שבתוך הבלוק למטה:
//    (שים לב: אל תעתיק את שורות ה-import או export מהקובץ הזה!)

/* --- תחילת קוד להעתקה ל-Google Apps Script ---

function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  if (rows.length > 0 && rows[0][0] === "id") { rows.shift(); }
  var data = rows.map(function(row) {
    return { id: row[0], name: row[1], guess: row[2], timestamp: row[3] };
  }).filter(function(item) { return item.id !== "" });
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) { sheet.appendRow(["id", "name", "guess", "timestamp"]); }
  try {
    var data = JSON.parse(e.postData.contents);
    sheet.appendRow([data.id, data.name, data.guess, data.timestamp]);
    return ContentService.createTextOutput(JSON.stringify({result: 'success'})).setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({result: 'error', error: err})).setMimeType(ContentService.MimeType.JSON);
  }
}

--- סוף קוד להעתקה --- */

// שלב 2: פרסום והגדרה
// --------------------------------------------------------
// 1. לחץ על כפתור "Deploy" (פריסה) בצד ימין למעלה -> "New deployment".
// 2. בחר בסוג (Gear Icon): "Web app".
// 3. הגדרות חשובות:
//    - Description: Hanukkah Game
//    - Execute as: Me (אני)
//    - Who has access: Anyone (כל אחד) <--- קריטי!
// 4. לחץ Deploy והעתק את ה-Web App URL.

// שלב 3: חיבור לאפליקציה
// --------------------------------------------------------
// הדבק את הכתובת בתוך המרכאות במשתנה למטה:

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwcvq1L67j6sO8-maHVuTY-hvRNFOcfE6VQPnvNTEaeREoWJqZucgCc4vyQN2QmK6UUSQ/exec'; // <--- ה-URL המלא

// ============================================================================

export const fetchGuessesFromSheet = async (): Promise<GuessRecord[]> => {
  if (!GOOGLE_SCRIPT_URL) {
    throw new Error('לא הוגדרה כתובת Google Sheets');
  }

  const response = await fetch(GOOGLE_SCRIPT_URL);
  if (!response.ok) {
    throw new Error(`שגיאת חיבור ל-Google Sheets (${response.status})`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('קובץ ה-Google Sheets אינו נגיש (נדרשת הרשאת גישה ציבורית לסקריפט)');
  }

  const data = await response.json();
  if (!Array.isArray(data)) return [];

  return data
    .filter((item: any) => item && item.name !== undefined && item.guess !== undefined)
    .map((item: any, index: number) => ({
      id: String(item.id || `${item.name}-${index}`),
      name: String(item.name).trim(),
      guess: Number(item.guess) || 0,
      timestamp: Number(item.timestamp) || 0,
    }));
};

export const saveGuessToSheet = async (guess: GuessRecord): Promise<void> => {
  if (!GOOGLE_SCRIPT_URL) {
    throw new Error('לא הוגדרה כתובת Google Sheets');
  }

  const response = await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(guess),
  });

  if (!response.ok) {
    throw new Error(`שגיאת שמירה ל-Google Sheets (${response.status})`);
  }
};



