'use client'

import * as React from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface EntitySelectExtraOption {
  value: string
  label: React.ReactNode
}

export interface EntitySelectProps<T> {
  items: T[]
  getValue: (item: T) => string
  getLabel: (item: T) => React.ReactNode
  /** Options rendered above `items`, e.g. a nullable "unassigned" sentinel. */
  extraOptions?: EntitySelectExtraOption[]
  name?: string
  id?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  /** Uncontrolled usage (plain HTML form submit via `name`). */
  defaultValue?: string
  /** Controlled usage. */
  value?: string
  onValueChange?: (value: string | null) => void
  className?: string
}

/**
 * Entity id picker built on top of `Select`. Solves the base-ui gotcha where
 * `SelectValue` renders the raw `value` instead of the matching item's label
 * unless a resolver is supplied — by resolving the label from `items` /
 * `extraOptions` automatically, so the trigger never shows a raw id.
 */
export function EntitySelect<T>({
  items,
  getValue,
  getLabel,
  extraOptions,
  name,
  id,
  required,
  disabled,
  placeholder = 'Pilih...',
  defaultValue,
  value,
  onValueChange,
  className,
}: EntitySelectProps<T>) {
  const resolveLabel = React.useCallback(
    (val: string): React.ReactNode => {
      const extra = extraOptions?.find((o) => o.value === val)
      if (extra) return extra.label
      const item = items.find((it) => getValue(it) === val)
      if (item) return getLabel(item)
      // base-ui ignores the `placeholder` prop whenever `children` is a
      // function, even if it returns null — so render the placeholder here.
      return <span className='text-muted-foreground'>{placeholder}</span>
    },
    [items, getValue, getLabel, extraOptions, placeholder]
  )

  return (
    <Select
      name={name}
      required={required}
      disabled={disabled}
      defaultValue={defaultValue}
      value={value}
      onValueChange={onValueChange}
    >
      <SelectTrigger id={id} className={className}>
        <SelectValue>{(val: string) => resolveLabel(val)}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {extraOptions?.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
        {items.map((item) => (
          <SelectItem key={getValue(item)} value={getValue(item)}>
            {getLabel(item)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
