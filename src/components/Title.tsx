export function Title({ first, second, className = "" }: { first: string; second: string; className?: string }) {
  return <h2 className={`reveal title-lg ${className}`}>{first}<span className="block text-soft">{second}</span></h2>;
}
