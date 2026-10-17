import { describe, it, expect } from 'vitest'
import {
  cleanText,
  isValidEmail,
  isValidDate,
  inList,
  isPositiveNumber,
  isNonNegativeNumber,
} from '../lib/validation'

describe('cleanText', () => {
  it('trims and truncates', () => {
    expect(cleanText('  hello world  ', 8)).toBe('hello wo')
  })
  it('non-string returns empty string', () => {
    expect(cleanText(42, 10)).toBe('')
    expect(cleanText(null, 10)).toBe('')
    expect(cleanText(undefined, 10)).toBe('')
  })
})

describe('isValidEmail', () => {
  it('accepts valid email', () => {
    expect(isValidEmail('a@b.co')).toBe(true)
  })
  it('rejects missing TLD', () => {
    expect(isValidEmail('a@b')).toBe(false)
  })
  it('rejects spaces', () => {
    expect(isValidEmail('a b@c.d')).toBe(false)
  })
})

describe('isValidDate', () => {
  it('accepts leap year date', () => {
    expect(isValidDate('2024-02-29')).toBe(true)
  })
  it('rejects non-leap Feb 29', () => {
    expect(isValidDate('2023-02-29')).toBe(false)
  })
  it('rejects impossible day', () => {
    expect(isValidDate('2024-02-30')).toBe(false)
  })
  it('rejects non-padded month', () => {
    expect(isValidDate('2024-1-1')).toBe(false)
  })
  it('rejects garbage', () => {
    expect(isValidDate('hello')).toBe(false)
  })
})

describe('inList', () => {
  it('accepts member', () => {
    expect(inList('New', ['New', 'Closed'] as const)).toBe(true)
  })
  it('rejects non-member', () => {
    expect(inList('Pending', ['New', 'Closed'] as const)).toBe(false)
  })
})

describe('isPositiveNumber', () => {
  it('accepts positive', () => {
    expect(isPositiveNumber(5)).toBe(true)
  })
  it('rejects zero', () => {
    expect(isPositiveNumber(0)).toBe(false)
  })
  it('rejects negative', () => {
    expect(isPositiveNumber(-1)).toBe(false)
  })
  it('rejects NaN', () => {
    expect(isPositiveNumber(NaN)).toBe(false)
  })
  it('rejects string', () => {
    expect(isPositiveNumber('5')).toBe(false)
  })
})

describe('isNonNegativeNumber', () => {
  it('accepts zero', () => {
    expect(isNonNegativeNumber(0)).toBe(true)
  })
  it('rejects negative', () => {
    expect(isNonNegativeNumber(-1)).toBe(false)
  })
  it('rejects string', () => {
    expect(isNonNegativeNumber('0')).toBe(false)
  })
})