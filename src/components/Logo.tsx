/** The Supercut wordmark, drawn from the brand logo's alpha so it takes any colour. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`} role="img" aria-label="Supercut Studios">
      <span className="logo__mark" aria-hidden="true" />
    </span>
  );
}
