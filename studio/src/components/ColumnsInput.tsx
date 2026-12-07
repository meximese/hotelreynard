import {insert, setIfMissing, useFormValue, type ArrayOfObjectsInputProps} from 'sanity'
import {rowLayouts} from '../../../shared/content-layout'

export function ColumnsInput(props: ArrayOfObjectsInputProps) {
  const layout = useFormValue([...props.path.slice(0, -1), 'layout'])
  const expected = rowLayouts.find((option) => option.value === layout)?.columns.length || 2
  const missing = expected - (props.value?.length || 0)
  return (
    <div>
      <p>
        {expected} columns in this layout. Extra columns wrap; changing layouts never deletes
        content.
      </p>
      {missing > 0 && (
        <button
          type="button"
          disabled={props.readOnly}
          onClick={() =>
            props.onChange([
              setIfMissing([]),
              insert(
                Array.from({length: missing}, () => ({
                  _type: 'layoutColumn',
                  _key: crypto.randomUUID().replaceAll('-', ''),
                  content: [],
                })),
                'after',
                [-1],
              ),
            ])
          }
        >
          Add {missing} missing column{missing === 1 ? '' : 's'}
        </button>
      )}
      {props.renderDefault(props)}
    </div>
  )
}
