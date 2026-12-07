import {useState} from 'react'
import {set, setIfMissing, unset, type ObjectInputProps} from 'sanity'
import {spacingOptions, type SectionSpacing} from '../../../shared/content-layout'

const breakpoints = [
  {key: 'base', title: 'Mobile / base'},
  {key: 'tablet', title: 'Tablet ≥768px'},
  {key: 'desktop', title: 'Desktop ≥1024px'},
] as const

const positions = {top: '1 / 2', right: '2 / 3', bottom: '3 / 2', left: '2 / 1'}

export function SpacingInput({
  value,
  onChange,
  readOnly,
  elementProps,
}: ObjectInputProps<SectionSpacing>) {
  const [breakpoint, setBreakpoint] = useState<keyof SectionSpacing>('base')
  return (
    <div
      id={elementProps.id}
      ref={elementProps.ref}
      tabIndex={-1}
      onFocus={elementProps.onFocus}
      onBlur={elementProps.onBlur}
      aria-describedby={elementProps['aria-describedby']}
      style={elementProps.style}
    >
      <div
        role="group"
        aria-label="Spacing breakpoint"
        style={{display: 'flex', gap: 8, marginBottom: 12}}
      >
        {breakpoints.map(({key, title}) => (
          <button
            type="button"
            key={key}
            aria-pressed={breakpoint === key}
            onClick={() => setBreakpoint(key)}
            style={{font: 'inherit', padding: 8}}
          >
            {title}
          </button>
        ))}
      </div>
      <p style={{fontSize: 12}}>
        Padding inside this section. Unset overrides inherit from smaller screens. Reset restores
        the website defaults.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 12,
          padding: 16,
          border: '1px dashed var(--card-border-color)',
        }}
      >
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <label
            key={side}
            style={{
              gridArea: positions[side],
              display: 'grid',
              gap: 6,
              fontSize: 12,
              textAlign: 'center',
              textTransform: 'capitalize',
            }}
          >
            {side}
            <select
              disabled={readOnly}
              value={value?.[breakpoint]?.[side] || ''}
              style={{font: 'inherit', padding: 6, width: '100%', minWidth: 0}}
              onChange={(event) =>
                onChange(
                  event.target.value
                    ? [
                        setIfMissing({_type: 'sectionSpacing'}),
                        setIfMissing({}, [breakpoint]),
                        set(event.target.value, [breakpoint, side]),
                      ]
                    : unset([breakpoint, side]),
                )
              }
            >
              <option value="">{breakpoint === 'base' ? 'Website default' : 'Inherit'}</option>
              {spacingOptions.map(({title, value: token}) => (
                <option key={token} value={token}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        ))}
        <span style={{gridArea: '2 / 2', alignSelf: 'center', textAlign: 'center', fontSize: 12}}>
          Content
        </span>
      </div>
      <button
        type="button"
        disabled={readOnly || !value}
        onClick={() => onChange(unset())}
        style={{marginTop: 12}}
      >
        Reset spacing
      </button>
    </div>
  )
}
