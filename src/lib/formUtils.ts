/**
 * Utility functions for form data processing
 */

/**
 * Trims whitespace from all string values in a form data object
 * Also collapses multiple consecutive spaces into a single space
 */
export const trimFormData = <T extends Record<string, any>>(data: T): T => {
  const trimmed = {} as T;
  
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      // Trim leading/trailing whitespace and collapse multiple spaces into one
      trimmed[key as keyof T] = value.trim().replace(/\s+/g, ' ') as T[keyof T];
    } else {
      trimmed[key as keyof T] = value;
    }
  }
  
  return trimmed;
};

/**
 * Trims a single string value
 */
export const trimStringValue = (value: string): string => {
  return value.trim().replace(/\s+/g, ' ');
};
