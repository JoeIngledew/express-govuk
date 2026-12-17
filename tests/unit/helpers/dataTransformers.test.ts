/* eslint-disable max-nested-callbacks */
import { expect, describe, test } from 'vitest';
import { test as fctest, fc } from '@fast-check/vitest';

import { extractFormFields, hasProperty, isRecord, safeBodyString } from '#src/scripts/helpers/dataTransformers.js';

describe('isRecord', () => {
  fctest('returns true for any non-array object', ({ g }) => {
    const obj = g(() => fc.object().filter(x => !Array.isArray(x)));
    expect(isRecord(obj)).toBeTruthy();
  });

  fctest('returns true for any record', ({ g }) => {
    const obj = g(fc.record, {});
    expect(isRecord(obj)).toBeTruthy();
  });

  fctest('returns false for any array', ({ g }) => {
    const arr = g(fc.array, fc.anything());
    expect(isRecord(arr)).toBeFalsy();
  });

  fctest('returns false for any non-object', ({ g }) => {
    const obj = g(() => fc.anything().filter(x => typeof x !== 'object'));
    expect(isRecord(obj)).toBeFalsy();
  });
});

describe('hasProperty', () => {
  fctest('returns true if the record contains the key', ({ g }) => {
    const key = g(fc.string);
    const value = g(fc.anything, {});
    const record: Record<string, unknown> = {};
    record[key] = value;
    expect(hasProperty(record, key)).toBeTruthy();
  });

  test('returns false if the record does not contain the key', () => {
    const keyA = 'a';
    const keyB = 'b';
    const record: Record<string, unknown> = {}
    record[keyA] = 'hello world';
    const result = hasProperty(record, keyB);
    expect(result).toBeFalsy();
  });
});

describe('safeBodyString', () => {
  fctest('returns empty string if the key is not present', ({ g }) => {
    const record: Record<string, unknown> = {};
    record.test = 'hello, world';
    const nonPresentKey = g(() => fc.string().filter(s => s !== 'test'));
    const sbs = safeBodyString(record, nonPresentKey);
    expect(sbs).toBe('');
  });

  fctest('returns value if the key is present', ({ g }) => {
    const record: Record<string, unknown> = {};
    const key = g(fc.string);
    const value = g(fc.string);
    record[key] = value;
    const sbs = safeBodyString(record, key);
    expect(sbs).toBe(value);
  });
});

describe('extractFormFields', () => {
  fctest('gets all values by key from a record', ({ g }) => {
    const keys = g(() => fc.array(fc.string()));
    const record: Record<string, string> = {};
    for (const k of keys) {
      record[k] = `${k}-VALUE`;
    }

    const fields = extractFormFields(record, keys);
    for (const k of keys) {
      expect(fields[k]).toBe(`${k}-VALUE`);
    }
  });

  test('gets an empty string for a missing key', () => {
    const keys = ['a','b','c'];
    const record = {}
    const fields = extractFormFields(record, keys);
    
    for (const k of keys) {
      expect(fields[k]).toBe('');
    }
  });
});