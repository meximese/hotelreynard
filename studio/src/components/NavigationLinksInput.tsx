import {insert, setIfMissing, type ArrayOfObjectsInputProps} from 'sanity'
import {starterNavigation} from '../../../shared/navigation'

export function NavigationLinksInput(props: ArrayOfObjectsInputProps) {
  return (
    <div>
      {!props.value?.length && !props.readOnly ? (
        <button
          type="button"
          onClick={() =>
            props.onChange([
              setIfMissing([]),
              insert(
                starterNavigation.map((link) => ({
                  ...link,
                  _type: 'navigationLink',
                  linkType: 'relative',
                })),
                'after',
                [-1],
              ),
            ])
          }
        >
          Use starter links
        </button>
      ) : null}
      {props.renderDefault(props)}
    </div>
  )
}
