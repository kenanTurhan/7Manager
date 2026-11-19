import { useId } from 'react'

export function ChampFormulaire({ label, ...propsInput }) {
  // useId relie le <label> à son <input> (accessibilité, clic sur le label).
  const id = useId()

  return (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...propsInput} />
    </div>
  )
}
