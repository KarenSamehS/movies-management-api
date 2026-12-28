import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Custom validators that copy the Movies API rules (middleware/validateMovie.js),
 * so the user sees the problem before the request is sent.
 */

/** The API rejects names and categories that are only spaces. */
export const notBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: unknown = control.value;
  if (typeof value === 'string' && value.length > 0 && value.trim() === '') {
    return { blank: true };
  }
  return null;
};

/** The API needs a whole number for the year. */
export const integer: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: unknown = control.value;
  if (value === null || value === '') {
    return null;
  }
  return Number.isInteger(Number(value)) ? null : { integer: true };
};

/** The API rejects years after the current year. Read the year each time, so it stays right on 1 January. */
export const notInFuture: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: unknown = control.value;
  const currentYear = new Date().getFullYear();
  if (value === null || value === '' || Number(value) <= currentYear) {
    return null;
  }
  return { future: { max: currentYear } };
};
