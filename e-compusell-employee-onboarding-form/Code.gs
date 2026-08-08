/**
 * Public entry point. Creates the HR onboarding form and response spreadsheet.
 *
 * @return {!Object} URLs and IDs for the created form and response spreadsheet.
 */
function createEmployeeOnboardingForm() {
  const form = buildEmployeeOnboardingForm_();
  const spreadsheet = createResponseSpreadsheet_();

  form.setDestination(FormApp.DestinationType.SPREADSHEET, spreadsheet.getId());
  PropertiesService.getScriptProperties()
    .setProperty('RESPONSE_SPREADSHEET_ID', spreadsheet.getId());

  const result = buildCreationResult_(form, spreadsheet);
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

/**
 * Cleans the configured existing response spreadsheet for Odoo import.
 *
 * @return {!Object} Cleanup and import-sheet summary.
 */
function cleanExistingResponseSpreadsheet() {
  const spreadsheet = openExistingResponseSpreadsheet_();
  const result = cleanResponseSpreadsheetForOdoo_(spreadsheet);
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

/**
 * Cleans the latest spreadsheet created by this script.
 *
 * @return {!Object} Cleanup and import-sheet summary.
 */
function cleanLatestResponseSpreadsheet() {
  const spreadsheet = openLatestResponseSpreadsheet_();
  const result = cleanResponseSpreadsheetForOdoo_(spreadsheet);
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

/**
 * Convenience alias for users running the project manually.
 *
 * @return {!Object} URLs and IDs for the created form and response spreadsheet.
 */
function run() {
  return createEmployeeOnboardingForm();
}
