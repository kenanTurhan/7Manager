export function CarteAuth({ titre, pied, children }) {
  return (
    <main className="page-auth">
      <section className="carte-auth">
        <h1>{titre}</h1>
        {children}
        {pied && <p className="carte-auth__pied">{pied}</p>}
      </section>
    </main>
  )
}
