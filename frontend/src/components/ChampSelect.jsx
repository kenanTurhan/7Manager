import { useId } from 'react'

// Équivalent de ChampFormulaire pour un menu déroulant : les <option> sont passées en children.
export function ChampSelect({ label, children, ...propsSelect }) {
  const id = useId()

  return (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      <select id={id} {...propsSelect}>
        {children}
      </select>
    </div>
  )
}
