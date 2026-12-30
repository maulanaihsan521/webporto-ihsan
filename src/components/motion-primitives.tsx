// This wrapper can be rendered on the server. Do not gate content on hydration,
// IntersectionObserver, or scrolling to a particular position.
export function SectionReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return <div className={className || undefined}>{children}</div>;
}

export function Counter({
  to, suffix = "", prefix = "", className,
}: {
  to: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  return <span className={className}>{prefix}{to.toLocaleString("id-ID")}{suffix}</span>;
}
