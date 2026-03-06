export function StatSection({ title, description, children, id }) {
  return (
    <section aria-labelledby={id} className="mb-10">
      <h2 id={id} className="mb-1 text-xs font-semibold uppercase tracking-widest text-zinc-500">
        {title}
      </h2>
      {description && (
        <p className="mb-4 text-xs text-zinc-600">{description}</p>
      )}
      {!description && <div className="mb-4" />}
      {children}
    </section>
  )
}
