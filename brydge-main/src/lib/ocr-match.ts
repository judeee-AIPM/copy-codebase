interface FieldPattern {
  name: string;
  pattern: RegExp | string;
  transform?: (value: string) => string;
  multiline?: boolean; // Allow matching across multiple lines
}

interface MatchResult {
  [key: string]: string | null;
}

/**
 * Matches specific fields from Tesseract OCR response
 * @param fields - Array of field patterns to match
 * @param ocrResult - Result from Tesseract.recognize()
 * @param options - Optional configuration
 * @returns Object with matched field values
 */
export function matchFields(
  fields: FieldPattern[],
  text: string,
  options: {
    caseSensitive?: boolean;
    normalizeWhitespace?: boolean;
  } = {}
): MatchResult {
  const { caseSensitive = false, normalizeWhitespace = true } = options;
  const result: MatchResult = {};

  let normalizedText = text || '';

  if (normalizeWhitespace) {
    normalizedText = normalizedText.replace(/\s+/g, ' ').trim();
  }

  fields.forEach((field) => {
    result[field.name] = null;

    const pattern =
      typeof field.pattern === 'string'
        ? new RegExp(field.pattern, caseSensitive ? '' : 'i')
        : field.pattern;

    const textToSearch = field.multiline ? text : normalizedText;
    const match = textToSearch.match(pattern);

    if (match) {
      let value = match[1] ?? match[0];
      if (field.transform) value = field.transform(value);
      result[field.name] = value.trim();
    }
  });

  return result;
}

/**
 * Extract form fields by looking for label-value pairs
 * @param labels - Array of field labels to search for
 * @param ocrResult - Result from Tesseract.recognize()
 * @returns Object with extracted values
 */
export function extractFormFields(labels: string[], text: string): MatchResult {
  const result: MatchResult = {};
  const lines = text.split('\n');

  labels.forEach((label) => {
    result[label] = null;

    const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern1 = new RegExp(`${escapedLabel}[:\\s]*([^\\n]+)`, 'i');
    const match1 = text.match(pattern1);

    if (match1?.[1]) {
      result[label] = match1[1].trim();
      return;
    }

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(label.toLowerCase())) {
        if (lines[i + 1]?.trim()) {
          result[label] = lines[i + 1].trim();
          return;
        }
      }
    }
  });

  return result;
}

/**
 * Extract all key-value pairs from form-like text
 * @param ocrResult - Result from Tesseract.recognize()
 * @param options - Configuration options
 * @returns Object with all found key-value pairs
 */
export function extractAllFormFields(
  text: string,
  options: {
    minKeyLength?: number;
    excludePatterns?: RegExp[];
  } = {}
): MatchResult {
  const { minKeyLength = 2, excludePatterns = [] } = options;
  const result: MatchResult = {};
  const lines = text.split('\n').filter(Boolean);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (excludePatterns.some((pattern) => pattern.test(line))) continue;

    const colonMatch = line.match(/^([^:]+):\s*(.+)$/);
    if (colonMatch) {
      const key = colonMatch[1].trim();
      const value = colonMatch[2].trim();
      if (key.length >= minKeyLength) result[key] = value;
      continue;
    }

    if (i + 1 < lines.length) {
      const nextLine = lines[i + 1].trim();
      if (line.length < 50 && line.length >= minKeyLength && nextLine) {
        result[line] = nextLine;
      }
    }
  }

  return result;
}

/**
 * Clean and normalize OCR text
 * @param text - Raw OCR text
 * @returns Cleaned text
 */
export function cleanOCRText(text: string): string {
  return text
    .replace(/[|©®]/g, '') // Remove common OCR artifacts
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/\n\s*\n/g, '\n') // Remove empty lines
    .trim();
}

/**
 * Predefined field labels for commodity/shipping forms
 */
export const COMMODITY_FORM_FIELDS = [
  'item',
  'description',
  'hs code',
  'quantity',
  'unit',
  'quality grade',
  'product grade',
  'origin country',
  'brand',
  'packaging requirements',
  'shelf life required',
  'certification required',
  'pricing terms',
  'preferred currency',
  'payment terms',
  'initial payment',
  'final payment',
  'delivery location',
  'port of loading',
  'port of discharge',
  'shipping method preferred',
  'delivery timeline',
  'vessel / aircraft',
  'order frequency',
  'documentation required',
  'quality standards'
];

/**
 * Extract commodity form fields with flexible label matching
 * @param ocrResult - Result from Tesseract.recognize()
 * @param customFields - Optional custom field list (uses COMMODITY_FORM_FIELDS by default)
 * @returns Object with extracted values
 */
export function extractCommodityFields(
  text: string,
  customFields?: string[]
): MatchResult {
  const fieldsToMatch = customFields || COMMODITY_FORM_FIELDS;
  return extractFormFields(fieldsToMatch, text);
}
