type Attributes = Record<string, string>;

interface HtmlObj {
  html: string;
}

interface TextObj {
  text: string;
}

type TextOrHtml = TextObj | HtmlObj;

type Hint = {
  id?: string;
  classes?: string;
  attributes?: Attributes;
} & TextOrHtml;

type Legend = {
  classes?: string;
  isPageHeading?: boolean;
} & TextOrHtml;

interface Fieldset {
  describedBy?: string;
  legend?: Legend;
  classes?: string;
  role?: string;
  attributes?: Attributes
  html?: string;
}

interface FormGroup {
  classes?: string;
  attributes?: Attributes;
  beforeInputs: TextOrHtml;
  afterInputs: TextOrHtml;
}

interface BaseQuestion {
  hint?: Hint;
  name: string;
  id: string;
  attributes?: Attributes;
  classes?: string;
  formGroup?: FormGroup;
};

type RadioOption = {
  id?: string;
  value: string;
  label?: {
    classes?: string;
    attributes?: Attributes;
  };
  hint?: Hint;
  divider?: string;
  checked?: boolean;
  conditional?: HtmlObj;
  disabled?: boolean;
  attributes?: Attributes;
} & TextOrHtml;

type RadioQuestion = {
  fieldset?: Fieldset;
  items: RadioOption[];
  idPrefix?: string;
} & BaseQuestion;

type Label = {
  for?: string;
  isPageHeading?: boolean;
  classes?: string;
  attributes?: Attributes;
} & TextOrHtml;

type CharCountQuestion = {
  rows?: number;
  maxlength: number;
  threshold?: string;
  countType?: 'words' | 'length';
  label: Label;
  spellcheck?: boolean;
  countMessage?: {
    classes?: string;
  };
  textareaDescriptionText?: string;
  charactersUnderLimitText?: string;
  charactersAtLimitText?: string;
  charactersOverLimitText?: string;
  wordsUnderLimitText?: string;
  wordsAtLimitText?: string;
  wordsOverLimitText?: string;
} & BaseQuestion;

type CheckboxItem = {
  id?: string;
  name?: string;
  value: string;
  label?: {
    classes?: string;
    attributes?: string;
  };
  hint?: Hint;
  divider?: string;
  checked?: boolean;
  conditional?: HtmlObj;
  behaviour?: 'exclusive';
  disabled?: boolean;
  attributes?: Attributes;
} & TextOrHtml;

type CheckboxQuestion = {
  fieldset?: Fieldset;
  describedBy?: string;
  idPrefix?: string;
  items: CheckboxItem[];
  values?: string[];
} & BaseQuestion;

interface DateQuestionItem {
  id?: string;
  name: string;
  label?: string;
  value?: string;
  autocomplete?: AutoFill;
  pattern?: string;
  classes?: string;
  attributes?: Attributes;
}


type DateQuestion = {
  namePrefix?: string;
  items: DateQuestionItem[];
  day?: DateQuestionItem;
  month?: DateQuestionItem;
  year?: DateQuestionItem;
  values?: {
    day: string;
    month: string;
    year: string;
  } | Record<string, string>;
} & BaseQuestion;

interface FileJsTrue {
  javascript: true;
  chooseFilesButtonText?: string;
  dropInstructionText?: string;
  multipleFilesChosenText?: string;
  noFileChosenText?: string;
  enteredDropZoneText?: string;
  leftDropZoneText?: string;
  wrapperClasses?: string;
  wrapperAttributes?: Attributes;
}

interface FileJsFalse {
  javascript?: false;
}

type FileJs = FileJsTrue | FileJsFalse;

type FileQuestion = {
  disabled?: boolean;
  multiple?: boolean;
  describedBy?: string;
  label: Label;
} & FileJs & BaseQuestion;

type InputMode =
| 'none'
| 'text'
| 'decimal'
| 'numeric'
| 'tel'
| 'search'
| 'email'
| 'url';

type TextPrefixSuffix = {
  classes?: string;
  attributes?: Attributes;
} & TextOrHtml;

type TextQuestion = {
  type?: string;
  inputmode?: InputMode
  value?: string;
  disabled?: boolean;
  label: Label;
  prefix?: TextPrefixSuffix;
  suffix?: TextPrefixSuffix;
  autocomplete?: AutoFill;
  pattern?: string;
  spellcheck?: boolean;
  autocapitalize?: boolean;
  inputWrapper?: {
    classes?: string;
    attributes?: Attributes;
  };
} & BaseQuestion;

type TextAreaQuestion = {
  spellcheck?: boolean;
  rows?: number;
  value?: string;
  disabled?: string;
  describedBy?: string;
  label: Label;
  autocomplete?: AutoFill;
} & BaseQuestion;

// helper function for 'default' one-q-per-page behaviour
function headingFieldSet(question: string): Fieldset {
  return {
    legend: {
      isPageHeading: true,
      classes: 'govuk-fieldset__legend--l',
      text: question,
    },
  };
}

// helper function for 'default' one-q-per-page behaviour
function headingLabel(question: string): Label {
  return {
    text: question,
    classes: 'govuk-label--l',
    isPageHeading: true,
  };
}

export type {
  CharCountQuestion,
  CheckboxQuestion,
  DateQuestion,
  FileQuestion,
  RadioQuestion,
  TextQuestion,
  TextAreaQuestion,
};

export {
  headingFieldSet,
  headingLabel,
}