/**
 * Creates and configures the E-Compusell employee onboarding form.
 *
 * @return {!FormApp.Form}
 */
function buildEmployeeOnboardingForm_() {
  const config = EMPLOYEE_ONBOARDING_CONFIG.form;
  const form = FormApp.create(config.title)
    .setTitle(config.title)
    .setDescription(config.description)
    .setConfirmationMessage(config.confirmationMessage)
    .setAllowResponseEdits(true)
    .setCollectEmail(false)
    .setProgressBar(true);

  addConfiguredSections_(form, EMPLOYEE_ONBOARDING_SCHEMA);
  return form;
}

/**
 * Adds all configured form sections and questions.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Array<!Object>} sections Section schema.
 */
function addConfiguredSections_(form, sections) {
  sections.forEach(function(section, index) {
    addSection_(form, section, index === 0);
    section.items.forEach(function(itemSpec) {
      addConfiguredItem_(form, itemSpec);
    });
  });
}

/**
 * Adds the page or section header for a form section.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} section Section schema.
 * @param {boolean} isFirstSection Whether this is the first form section.
 */
function addSection_(form, section, isFirstSection) {
  const sectionItem = isFirstSection ? form.addSectionHeaderItem() : form.addPageBreakItem();
  sectionItem.setTitle(section.title);
  if (section.helpText) {
    sectionItem.setHelpText(section.helpText);
  }
}

/**
 * Adds one configured item to the form.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addConfiguredItem_(form, spec) {
  switch (spec.type) {
    case ONBOARDING_ITEM_TYPES.CHECKBOX:
      addCheckboxItem_(form, spec);
      return;
    case ONBOARDING_ITEM_TYPES.DATE:
      addDateItem_(form, spec);
      return;
    case ONBOARDING_ITEM_TYPES.DROPDOWN:
      addDropdownItem_(form, spec);
      return;
    case ONBOARDING_ITEM_TYPES.FILE_UPLOAD:
      addFileUploadOrFallbackItem_(form, spec);
      return;
    case ONBOARDING_ITEM_TYPES.MULTIPLE_CHOICE:
      addMultipleChoiceItem_(form, spec);
      return;
    case ONBOARDING_ITEM_TYPES.PARAGRAPH:
      addParagraphItem_(form, spec);
      return;
    case ONBOARDING_ITEM_TYPES.TEXT:
      addTextItem_(form, spec);
      return;
    default:
      throwUnsupportedType_(spec);
  }
}

/**
 * Adds a text item with optional validation.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addTextItem_(form, spec) {
  const item = applyItemSettings_(form.addTextItem(), spec);
  if (spec.validation) {
    item.setValidation(createTextValidation_(spec.validation));
  }
}

/**
 * Adds a paragraph item.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addParagraphItem_(form, spec) {
  applyItemSettings_(form.addParagraphTextItem(), spec);
}

/**
 * Adds a date item.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addDateItem_(form, spec) {
  applyItemSettings_(form.addDateItem(), spec);
}

/**
 * Adds a dropdown item.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addDropdownItem_(form, spec) {
  const item = applyItemSettings_(form.addListItem(), spec);
  item.setChoiceValues(getChoiceValues_(spec.optionsKey));
}

/**
 * Adds a multiple-choice item.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addMultipleChoiceItem_(form, spec) {
  const item = applyItemSettings_(form.addMultipleChoiceItem(), spec);
  item.setChoiceValues(getChoiceValues_(spec.optionsKey));
}

/**
 * Adds a checkbox item.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addCheckboxItem_(form, spec) {
  const item = applyItemSettings_(form.addCheckboxItem(), spec);
  item.setChoiceValues(getChoiceValues_(spec.optionsKey));
}

/**
 * Adds a file upload question when supported; otherwise asks for a Drive URL.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 */
function addFileUploadOrFallbackItem_(form, spec) {
  if (typeof form.addFileUploadItem === 'function') {
    try {
      const item = applyItemSettings_(form.addFileUploadItem(), spec);
      configureFileUploadLimits_(item);
      return;
    } catch (error) {
      addFileUploadFallbackItem_(form, spec, error);
      return;
    }
  }

  addFileUploadFallbackItem_(form, spec);
}

/**
 * Adds a text fallback for environments where file uploads are unavailable.
 *
 * @param {!FormApp.Form} form Target form.
 * @param {!Object} spec Item schema.
 * @param {Error=} error Optional file-upload creation error.
 */
function addFileUploadFallbackItem_(form, spec, error) {
  if (error) {
    Logger.log('File upload fallback used for "' + spec.title + '": ' + error.message);
  }

  const fallbackSpec = {
    helpText: 'File upload is unavailable in this Apps Script environment. Paste a Drive file URL.',
    required: spec.required,
    title: spec.title + ' - Drive File URL',
  };
  applyItemSettings_(form.addTextItem(), fallbackSpec);
}

/**
 * Sets conservative upload limits when the FileUploadItem API supports them.
 *
 * @param {!Object} item File upload item.
 */
function configureFileUploadLimits_(item) {
  if (typeof item.setMaxFiles === 'function') {
    try {
      item.setMaxFiles(1);
    } catch (error) {
      Logger.log('Unable to set file upload limit: ' + error.message);
    }
  }
}
