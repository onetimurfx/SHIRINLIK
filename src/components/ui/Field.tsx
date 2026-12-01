import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

interface Common {
  label: string
  error?: string
  hint?: string
}

type Props = Common &
  (
    | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
    | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  )

export function Field({ label, error, hint, ...props }: Props) {
  const id = useId()
  const note = error ?? hint
  const shared = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': note ? `${id}-note` : undefined,
  }
  let control
  if (props.multiline) {
    const { multiline: _, ...rest } = props
    control = <textarea rows={3} {...rest} {...shared} className="field resize-y" />
  } else {
    const { multiline: _, ...rest } = props
    control = <input {...rest} {...shared} className="field" />
  }
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {control}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'font-medium text-berry-600' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  )
}
