/**
 * Creates the spreadsheet that receives form responses.
 *
 * @return {!SpreadsheetApp.Spreadsheet}
 */
function createResponseSpreadsheet_() {
  const spreadsheetName = EMPLOYEE_ONBOARDING_CONFIG.form.responseSpreadsheetName;
  const spreadsheet = SpreadsheetApp.create(spreadsheetName);
  spreadsheet.setSpreadsheetTimeZone(Session.getScriptTimeZone());
  return spreadsheet;
}

/**
 * Builds the response object returned by public entry points.
 *
 * @param {!FormApp.Form} form Created onboarding form.
 * @param {!SpreadsheetApp.Spreadsheet} spreadsheet Response destination.
 * @return {!Object}
 */
function buildCreationResult_(form, spreadsheet) {
  return {
    editUrl: form.getEditUrl(),
    formId: form.getId(),
    formUrl: form.getPublishedUrl(),
    spreadsheetId: spreadsheet.getId(),
    spreadsheetUrl: spreadsheet.getUrl(),
    title: form.getTitle(),
  };
}

/**
 * Applies shared title/help/required settings to a Google Forms item.
 *
 * @param {!Object} item Google Forms item instance.
 * @param {!Object} spec Schema item configuration.
 * @return {!Object}
 */
function applyItemSettings_(item, spec) {
  item.setTitle(spec.title);
  if (spec.helpText) {
    item.setHelpText(spec.helpText);
  }
  if (typeof item.setRequired === 'function') {
    item.setRequired(Boolean(spec.required));
  }
  return item;
}

/**
 * Returns configured choice values for a choice item.
 *
 * @param {string} optionsKey Key under EMPLOYEE_ONBOARDING_CONFIG.dropdowns.
 * @return {!Array<string>}
 */
function getChoiceValues_(optionsKey) {
  const values = EMPLOYEE_ONBOARDING_CONFIG.dropdowns[optionsKey];
  if (!values || !values.length) {
    throw new Error('Missing choice configuration for optionsKey: ' + optionsKey);
  }
  return values.slice();
}

/**
 * Throws when the schema contains an unsupported item type.
 *
 * @param {!Object} spec Schema item configuration.
 */
function throwUnsupportedType_(spec) {
  throw new Error('Unsupported form item type "' + spec.type + '" for: ' + spec.title);
}

/**
 * Opens the existing response spreadsheet configured for one-time cleanup.
 *
 * @return {!SpreadsheetApp.Spreadsheet}
 */
function openExistingResponseSpreadsheet_() {
  const spreadsheetId = EMPLOYEE_ONBOARDING_CONFIG.form.existingResponseSpreadsheetId;
  if (!spreadsheetId) {
    throw new Error('Set form.existingResponseSpreadsheetId in Config.gs first.');
  }
  return SpreadsheetApp.openById(spreadsheetId);
}

/**
 * Opens the most recent response spreadsheet created by this script.
 *
 * @return {!SpreadsheetApp.Spreadsheet}
 */
function openLatestResponseSpreadsheet_() {
  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty('RESPONSE_SPREADSHEET_ID');
  if (!spreadsheetId) {
    throw new Error('No latest response spreadsheet ID found. Run createEmployeeOnboardingForm first.');
  }
  return SpreadsheetApp.openById(spreadsheetId);
}

/**
 * Cleans response headers and rebuilds the Odoo import tab.
 *
 * @param {!SpreadsheetApp.Spreadsheet} spreadsheet Response spreadsheet.
 * @return {!Object}
 */
function cleanResponseSpreadsheetForOdoo_(spreadsheet) {
  const responseSheet = findResponseSheet_(spreadsheet);
  cleanResponseHeaderRow_(responseSheet);
  const importResult = rebuildOdooImportSheet_(spreadsheet, responseSheet);
  return {
    importSheetName: importResult.sheetName,
    importedRows: importResult.rows,
    responseSheetName: responseSheet.getName(),
    spreadsheetUrl: spreadsheet.getUrl(),
  };
}

/**
 * Finds the raw Google Form response sheet.
 *
 * @param {!SpreadsheetApp.Spreadsheet} spreadsheet Response spreadsheet.
 * @return {!SpreadsheetApp.Sheet}
 */
function findResponseSheet_(spreadsheet) {
  const importSheetName = EMPLOYEE_ONBOARDING_CONFIG.odooImport.sheetName;
  const sheets = spreadsheet.getSheets();
  const responseSheet = sheets.find(function(sheet) {
    return sheet.getName().indexOf('Form Responses') === 0;
  });
  return responseSheet || sheets.find(function(sheet) {
    return sheet.getName() !== importSheetName;
  }) || sheets[0];
}

/**
 * Removes helper text in parentheses from the raw response sheet headers.
 *
 * @param {!SpreadsheetApp.Sheet} sheet Raw response sheet.
 */
function cleanResponseHeaderRow_(sheet) {
  const lastColumn = sheet.getLastColumn();
  if (lastColumn < 1 || sheet.getLastRow() < 1) {
    return;
  }
  const range = sheet.getRange(1, 1, 1, lastColumn);
  const headers = range.getValues()[0].map(cleanOdooHeader_);
  range.setValues([headers]);
}

/**
 * Rebuilds an Odoo-ready import tab with only configured template fields.
 *
 * @param {!SpreadsheetApp.Spreadsheet} spreadsheet Response spreadsheet.
 * @param {!SpreadsheetApp.Sheet} responseSheet Raw response sheet.
 * @return {!Object}
 */
function rebuildOdooImportSheet_(spreadsheet, responseSheet) {
  const fields = EMPLOYEE_ONBOARDING_CONFIG.odooImport.fieldHeaders;
  const values = getResponseValues_(responseSheet);
  const rows = buildOdooImportRows_(values, fields);
  const importSheet = resetImportSheet_(spreadsheet);

  importSheet.getRange(1, 1, rows.length, fields.length).setValues(rows);
  importSheet.setFrozenRows(1);
  importSheet.autoResizeColumns(1, fields.length);

  return {rows: Math.max(rows.length - 1, 0), sheetName: importSheet.getName()};
}

/**
 * Returns the response values or an empty header row when no data exists.
 *
 * @param {!SpreadsheetApp.Sheet} responseSheet Raw response sheet.
 * @return {!Array<!Array<*>>}
 */
function getResponseValues_(responseSheet) {
  if (responseSheet.getLastRow() < 1 || responseSheet.getLastColumn() < 1) {
    return [[]];
  }
  return responseSheet.getDataRange().getValues();
}

/**
 * Builds import rows in Odoo template order.
 *
 * @param {!Array<!Array<*>>} responseValues Raw response values.
 * @param {!Array<string>} fields Odoo import fields.
 * @return {!Array<!Array<*>>}
 */
function buildOdooImportRows_(responseValues, fields) {
  const headers = responseValues[0].map(cleanOdooHeader_);
  const indexMap = buildFieldIndexMap_(headers, fields);
  const rows = [fields.slice()];

  responseValues.slice(1).forEach(function(row) {
    rows.push(fields.map(function(field, index) {
      const columnIndex = indexMap[index];
      return columnIndex === -1 ? '' : row[columnIndex];
    }));
  });
  return rows;
}

/**
 * Builds a field-to-column map while supporting duplicate header names.
 *
 * @param {!Array<string>} headers Cleaned response headers.
 * @param {!Array<string>} fields Odoo import fields.
 * @return {!Array<number>}
 */
function buildFieldIndexMap_(headers, fields) {
  const usedIndexes = {};
  return fields.map(function(field) {
    const index = findNextHeaderIndex_(headers, field, usedIndexes);
    if (index !== -1) {
      usedIndexes[index] = true;
    }
    return index;
  });
}

/**
 * Finds the next unused matching header index.
 *
 * @param {!Array<string>} headers Cleaned response headers.
 * @param {string} field Odoo field name.
 * @param {!Object} usedIndexes Already mapped column indexes.
 * @return {number}
 */
function findNextHeaderIndex_(headers, field, usedIndexes) {
  for (let index = 0; index < headers.length; index++) {
    if (!usedIndexes[index] && headers[index] === field) {
      return index;
    }
  }
  return -1;
}

/**
 * Creates or clears the Odoo import sheet.
 *
 * @param {!SpreadsheetApp.Spreadsheet} spreadsheet Response spreadsheet.
 * @return {!SpreadsheetApp.Sheet}
 */
function resetImportSheet_(spreadsheet) {
  const sheetName = EMPLOYEE_ONBOARDING_CONFIG.odooImport.sheetName;
  const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
  sheet.clear();
  return sheet;
}

/**
 * Removes form-filler hints from labels, for example "Field (Hint)" -> "Field".
 *
 * @param {*} header Header value.
 * @return {string}
 */
function cleanOdooHeader_(header) {
  return String(header || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
