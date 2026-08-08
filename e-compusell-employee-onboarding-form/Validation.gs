/**
 * Validation type names used by the onboarding form schema.
 * @const {Object}
 */
const ONBOARDING_VALIDATION_TYPES = Object.freeze({
  AADHAAR: 'AADHAAR',
  ACCOUNT_NUMBER: 'ACCOUNT_NUMBER',
  EMAIL: 'EMAIL',
  IFSC: 'IFSC',
  PAN: 'PAN',
  ESIC_NUMBER: 'ESIC_NUMBER',
  PF_ACCOUNT_NUMBER: 'PF_ACCOUNT_NUMBER',
  PF_NUMBER: 'PF_NUMBER',
  PHONE: 'PHONE',
  PIN_CODE: 'PIN_CODE',
  UAN: 'UAN',
});

/**
 * Text validation rules for Indian HR onboarding fields.
 * @const {Object}
 */
const ONBOARDING_VALIDATION_RULES = Object.freeze({
  AADHAAR: Object.freeze({
    pattern: '^\\d{12}$',
    helpText: 'Enter a 12-digit Aadhaar number without spaces.',
  }),
  ACCOUNT_NUMBER: Object.freeze({
    pattern: '^\\d{9,18}$',
    helpText: 'Enter a valid bank account number with 9 to 18 digits.',
  }),
  IFSC: Object.freeze({
    pattern: '^[A-Z]{4}0[A-Z0-9]{6}$',
    helpText: 'Enter a valid IFSC code, for example HDFC0001234.',
  }),
  PAN: Object.freeze({
    pattern: '^[A-Z]{5}[0-9]{4}[A-Z]$',
    helpText: 'Enter a valid PAN, for example ABCDE1234F.',
  }),
  ESIC_NUMBER: Object.freeze({
    pattern: '^\\d{17}$',
    helpText: 'Enter a 17-digit ESIC number.',
  }),
  PF_ACCOUNT_NUMBER: Object.freeze({
    pattern: '^\\d{22}$',
    helpText: 'Enter a 22-digit PF account number.',
  }),
  PF_NUMBER: Object.freeze({
    pattern: '^[A-Z]{2}\\/?[A-Z]{3}\\/?\\d{7}\\/?\\d{3}\\/?\\d{7}$',
    helpText: 'Enter a valid PF number in standard EPFO format.',
  }),
  PHONE: Object.freeze({
    pattern: '^(\\+91[-\\s]?)?[6-9]\\d{9}$',
    helpText: 'Enter a valid Indian mobile number.',
  }),
  PIN_CODE: Object.freeze({
    pattern: '^\\d{6}$',
    helpText: 'Enter a 6-digit PIN code.',
  }),
  UAN: Object.freeze({
    pattern: '^\\d{12}$',
    helpText: 'Enter a 12-digit UAN.',
  }),
});

/**
 * Creates a Google Forms text validation for the requested validation type.
 *
 * @param {string} validationType Configured validation type.
 * @return {!FormApp.TextValidation}
 */
function createTextValidation_(validationType) {
  if (validationType === ONBOARDING_VALIDATION_TYPES.EMAIL) {
    return FormApp.createTextValidation()
      .requireTextIsEmail()
      .setHelpText('Enter a valid email address.')
      .build();
  }

  const rule = ONBOARDING_VALIDATION_RULES[validationType];
  if (!rule) {
    throw new Error('Unknown text validation type: ' + validationType);
  }

  return FormApp.createTextValidation()
    .requireTextMatchesPattern(rule.pattern)
    .setHelpText(rule.helpText)
    .build();
}
