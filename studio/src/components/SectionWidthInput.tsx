import type {StringInputProps} from 'sanity'
import {resolveSectionWidth} from '../../../shared/content-layout'
import {VisualOptionsInput} from './VisualOptionsInput'

export function SectionWidthInput(props: StringInputProps) {
  // Show older "default" values as Document without rewriting the document.
  return <VisualOptionsInput {...props} value={resolveSectionWidth(props.value)} />
}
