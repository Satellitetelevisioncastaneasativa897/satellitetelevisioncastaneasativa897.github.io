export { Ie } from './ie.js';
export { format, generate, isValid, strip, validate } from './functions.js';
export { InvalidStateRuleException } from './invalid-state-rule-exception.js';
export { StateEnum } from './state.js';
export type { StateCode, StateInput, StateUf } from './state.js';

// Re-exported from @capibr/core so callers need a single import.
export { ReasonCode, ValidationException } from '@capibr/core';
export type { DocumentMeta, ValidationResult } from '@capibr/core';
