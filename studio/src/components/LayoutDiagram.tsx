import {rowLayouts} from '../../../shared/content-layout'

export function LayoutDiagram({value}: {value: string}) {
  const row = rowLayouts.find((layout) => layout.value === value)
  const vertical = ['imageTop', 'imageBottom', 'vertical'].includes(value)
  const columns =
    row?.columns ||
    (value === 'grid'
      ? [1, 1, 1, 1]
      : value === 'custom'
        ? [2, 1]
        : value === 'repeater'
          ? [2, 1]
          : ['imageLeft', 'imageRight', 'imageTop', 'imageBottom'].includes(value)
            ? [1, 1]
            : value === 'vertical'
              ? [1, 1, 1]
              : [1])
  const width = (
    {
      small: '25%',
      big: '50%',
      wide: '75%',
      document: '68%',
      narrow: '44%',
      bleed: '100%',
    } as Record<string, string>
  )[value]
  return (
    <span
      aria-hidden="true"
      style={{
        display: value === 'grid' ? 'grid' : 'flex',
        gridTemplateColumns: value === 'grid' ? 'repeat(2, 1fr)' : undefined,
        flexDirection: vertical ? 'column' : 'row',
        gap: 4,
        height: 36,
        marginBottom: 8,
        justifyContent: 'center',
      }}
    >
      {columns.map((size, index) => {
        const copy =
          (['imageLeft', 'imageTop'].includes(value) && index === 1) ||
          (['imageRight', 'imageBottom'].includes(value) && index === 0)
        return (
          <span
            key={index}
            style={{
              flex: width ? undefined : size,
              width,
              height: value === 'repeater' ? (index === 0 ? 28 : 22) : undefined,
              marginTop: value === 'repeater' && index === 1 ? 14 : undefined,
              borderRadius: 2,
              background: copy
                ? 'repeating-linear-gradient(to bottom, var(--card-border-color) 0 3px, transparent 3px 7px)'
                : 'var(--card-border-color)',
            }}
          />
        )
      })}
    </span>
  )
}
