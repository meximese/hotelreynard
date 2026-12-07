import type {StringInputProps} from 'sanity'
import {set} from 'sanity'
import {LayoutDiagram} from './LayoutDiagram'

export function VisualOptionsInput(props: StringInputProps) {
  const {value, onChange, readOnly, schemaType, elementProps} = props
  const options = (schemaType.options?.list || []) as {title: string; value: string}[]
  return (
    <div
      id={elementProps.id}
      role="radiogroup"
      aria-label={schemaType.title}
      aria-describedby={elementProps['aria-describedby']}
      style={{
        ...elementProps.style,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
        gap: 8,
      }}
    >
      {options.map((option, index) => {
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            ref={value === option.value || (!value && index === 0) ? elementProps.ref : undefined}
            onFocus={elementProps.onFocus}
            onBlur={elementProps.onBlur}
            disabled={readOnly}
            tabIndex={value === option.value || (!value && index === 0) ? 0 : -1}
            onClick={() => onChange(set(option.value))}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
              event.preventDefault()
              const next =
                (index +
                  (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) +
                  options.length) %
                options.length
              onChange(set(options[next].value))
              const buttons = event.currentTarget.parentElement?.querySelectorAll('button')
              buttons?.[next]?.focus()
            }}
            style={{
              padding: 12,
              borderRadius: 4,
              border:
                value === option.value
                  ? '2px solid var(--card-focus-ring-color, #6688dd)'
                  : '2px solid var(--card-border-color)',
              background: 'var(--card-bg-color)',
              color: 'var(--card-fg-color)',
              cursor: 'pointer',
              font: 'inherit',
            }}
          >
            <LayoutDiagram value={option.value} />
            <span style={{fontSize: 12}}>{option.title}</span>
          </button>
        )
      })}
    </div>
  )
}
