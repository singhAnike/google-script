# E-Compusell Employee Onboarding Google Form

Production-ready Google Apps Script project that creates an HR Employee Information Form for **E-Compusell Pvt. Ltd.** and links responses to a newly created Google Sheet. The form questions follow the HR employee Odoo import template fields exactly.

## Files

- `Code.gs` - public entry points.
- `Config.gs` - company details, dropdown choices, checkbox choices, and form schema.
- `FormBuilder.gs` - Google Form creation logic.
- `Validation.gs` - email, phone, PAN, Aadhaar, UAN, PF account number, and ESIC number validations.
- `Utilities.gs` - shared helpers and result formatting.
- `README.md` - setup and usage notes.

## Setup

1. Open [script.google.com](https://script.google.com).
2. Create a new Apps Script project.
3. Add the `.gs` files from this folder with the same filenames.
4. Run `createEmployeeOnboardingForm`.
5. Approve the requested Google permissions.
6. Open **Executions** or **Logs** to copy the returned `formUrl`, `editUrl`, and `spreadsheetUrl`.

## Return Value

`createEmployeeOnboardingForm()` returns:

```json
{
  "editUrl": "Google Form editor URL",
  "formId": "Created form ID",
  "formUrl": "Published Google Form URL",
  "spreadsheetId": "Response spreadsheet ID",
  "spreadsheetUrl": "Response spreadsheet URL",
  "title": "Form title"
}
```

## Clean Odoo Import Headers

If form question labels contain helper text in parentheses, for example `Field of Study (Engineering, Commerce, Business, Administration)`, run:

```js
cleanExistingResponseSpreadsheet()
```

This opens the spreadsheet ID configured in `Config.gs`, removes parenthetical helper text from the raw response headers, and creates or refreshes an `Odoo Import` sheet containing only the fields from the HR employee template.

For a spreadsheet created by the latest `createEmployeeOnboardingForm()` run, use:

```js
cleanLatestResponseSpreadsheet()
```

## Notes

- All dropdown, multiple-choice, and checkbox values are centralized in `Config.gs`.
- The script creates a new response spreadsheet every time it runs.
- Google Forms automatically shows an asterisk for required questions.
