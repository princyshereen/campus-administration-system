function formatLabel(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (character) => character.toUpperCase())
    .replace(/\bId\b/g, 'ID')
}

function inputType(field) {
  if (field.type === 'Number') return 'number'
  if (field.type === 'Date') return 'date'
  if (field.name === 'email') return 'email'
  if (field.name === 'phone') return 'tel'
  return 'text'
}

function placeholder(field) {
  if (field.type === 'ObjectId') return `Enter an existing ${field.ref || 'record'} ID`
  if (field.name === 'email') return 'name@example.com'
  if (field.name === 'phone') return 'Enter phone number'
  if (field.type === 'Number') return `Enter ${formatLabel(field.name).toLowerCase()}`
  return `Enter ${formatLabel(field.name).toLowerCase()}`
}

export default function FormInput({ field, value, onChange, readOnly = false }) {
  const objectId = field.type === 'ObjectId'

  return (
    <div className="form-field">
      <div className="field-label-row">
        <label htmlFor={field.name}>{formatLabel(field.name)}</label>
        <span className="field-requirement">
          {field.required
            ? field.unique
              ? 'Required · unique'
              : 'Required'
            : 'Optional'}
        </span>
      </div>
      <input
        id={field.name}
        name={field.name}
        type={inputType(field)}
        value={value ?? ''}
        onChange={(event) => onChange(field.name, event.target.value)}
        readOnly={readOnly}
        placeholder={placeholder(field)}
        required={field.required}
        step={field.type === 'Number' ? 'any' : undefined}
        pattern={objectId ? '[a-fA-F0-9]{24}' : undefined}
        title={objectId ? 'Enter a 24-character MongoDB ObjectId.' : undefined}
        autoComplete={field.name === 'email' ? 'email' : 'off'}
      />
      {objectId && (
        <span className="field-hint">
          Leave blank if this parent is not linked to a student yet.
        </span>
      )}
    </div>
  )
}
