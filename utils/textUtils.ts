/**
 * Cleans and standardizes a company name for professional use in exports.
 * - Standardizes common Algerian company suffixes (SARL, EURL, SPA).
 * - Removes emojis, quotes, apostrophes, parentheses, and other symbols.
 * - Normalizes various dash types to a standard hyphen.
 * - Collapses multiple whitespace characters into a single space.
 * - Trims leading/trailing whitespace and punctuation.
 *
 * @param name The raw company name string.
 * @returns A cleaned, standardized company name.
 */
export const cleanCompanyName = (name: string): string => {
  if (!name) return '';

  let cleanedName = name;

  // 1. Standardize common Algerian company suffixes (case-insensitive)
  cleanedName = cleanedName.replace(/\b(s\.?a\.?r\.?l\.?)\b/gi, 'SARL');
  cleanedName = cleanedName.replace(/\b(e\.?u\.?r\.?l\.?)\b/gi, 'EURL');
  cleanedName = cleanedName.replace(/\b(s\.?p\.?a\.?)\b/gi, 'SPA');

  // 2. Normalize dashes and remove problematic punctuation.
  cleanedName = cleanedName.replace(/[—–]/g, '-'); // Normalize en/em dashes
  cleanedName = cleanedName.replace(/['"“”‘’`´,()]/g, ''); // Remove quotes, apostrophes, commas, parentheses

  // 3. Remove emojis and non-standard symbols/invisible characters.
  cleanedName = cleanedName.replace(
    /([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]|[\u200B-\u200D\uFEFF])/g,
    ''
  );

  // 4. Normalize whitespace and trim the result.
  cleanedName = cleanedName.replace(/\s+/g, ' ').trim();

  // 5. Remove any leading/trailing punctuation (dots, hyphens).
  cleanedName = cleanedName.replace(/^[.,\s-]+/, '').replace(/[.,\s-]+$/, '');

  return cleanedName;
};


/**
 * Validates an Algerian phone number.
 * Must be 10 digits starting with 05, 06, or 07, or be in international format
 * +213 followed by 9 digits (where the first is 5, 6, or 7).
 * Spaces, parentheses, and hyphens are ignored during validation.
 * @param phone The phone number string to validate.
 * @returns True if the number is valid, false otherwise.
 */
export const isValidAlgerianPhoneNumber = (phone: string | undefined): boolean => {
  if (!phone) return false;

  // Remove common separators to get only digits and the plus sign.
  const digits = phone.replace(/[\s-()]/g, '');

  // Regex for Algerian phone numbers:
  // ^0[567]\d{8}$ : e.g., 0551234567
  // ^(\+213|213)[567]\d{8}$ : e.g., +213551234567 or 213551234567
  const algerianPhoneRegex = /^(0[567]\d{8}|(?:\+213|213)[567]\d{8})$/;

  return algerianPhoneRegex.test(digits);
};
