// সব section-এর heading একই style-এ থাকবে
export default function SectionHeading({ badge, title, highlight, description, align = 'center' }) {
  return (
    <div className={`max-w-2xl space-y-4 ${align === 'center' ? 'mx-auto text-center' : 'text-left'}`}>
      {badge && (
        <span className="inline-flex rounded-full bg-secondary px-4 py-1 text-sm font-semibold text-primary">
          {badge}
        </span>
      )}
      <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {title}{' '}
        {highlight && (
          <span className="rounded-md bg-accent px-2 text-accent-foreground">{highlight}</span>
        )}
      </h2>
      {description && (
        <p className="text-base leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
