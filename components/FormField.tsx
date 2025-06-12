import React from 'react'

const FormField = ({
    id ,
    label,
    // description,
    type = 'text',
    value,
    onChange,
    placeholder,
    as = "input",
    options = [],
} : FormFieldProps) => {

    return (
        <div className={'form-field'}>
            <label htmlFor={id}>{label}</label>

            { as === "textarea"
                ? <textarea
                    id={id}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    name={id}
                />
                : as === "select"
                ? <select
                    id={id}
                    value={value}
                    onChange={onChange}
                    name={id}
                >
                    {options.map(({value, label}) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
                : <input
                    id={id}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    name={id}
                    type={type}
                />
            }
        </div>
    )
}
export default FormField
