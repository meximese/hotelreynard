import {useState} from 'react'
import {set, setIfMissing, unset, type ObjectInputProps} from 'sanity'
import {
  gridSpacingOptions,
  sectionSpacingOptions,
  spacingOptions,
  type SectionSpacing,
} from '../../../shared/content-layout'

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
        Each position adds a quarter grid-guide step. Unset overrides inherit from smaller screens.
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
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => {
          const saved = value?.[breakpoint]?.[side]
          const selectedIndex = gridSpacingOptions.findIndex((option) => option.value === saved)
          const defaultLabel = breakpoint === 'base' ? 'Default' : 'Inherit'
          const savedLabel = [...spacingOptions, ...sectionSpacingOptions].find(
            (option) => option.value === saved,
          )?.title
          const stepLabel =
            selectedIndex >= 0
              ? `${selectedIndex} of 8`
              : saved
                ? `Saved: ${savedLabel || saved}`
                : defaultLabel
          return (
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
              <input
                type="range"
                aria-label={`${side} padding`}
                aria-valuetext={stepLabel}
                min={0}
                max={8}
                step={1}
                value={selectedIndex >= 0 ? selectedIndex : 0}
                disabled={readOnly}
                style={{width: '100%', minWidth: 0, margin: 0}}
                onChange={(event) => {
                  const option = gridSpacingOptions[Number(event.target.value)]
                  onChange([
                    setIfMissing({_type: 'sectionSpacing'}),
                    setIfMissing({}, [breakpoint]),
                    set(option.value, [breakpoint, side]),
                  ])
                }}
              />
              <span style={{display: 'flex', justifyContent: 'space-between'}} aria-hidden="true">
                {gridSpacingOptions.map((option, index) => (
                  <span key={option.value}>{index}</span>
                ))}
              </span>
              <button
                type="button"
                disabled={readOnly || !saved}
                aria-label={`${side}: ${defaultLabel.toLowerCase()}`}
                onClick={() => onChange(unset([breakpoint, side]))}
              >
                {defaultLabel}
              </button>
            </label>
          )
        })}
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
