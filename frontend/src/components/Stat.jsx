import ResourceIcon from './icons/ResourceIcon';

/** Icon + value pair used in the navbar and planet panels. */
export default function Stat({ type, variant, value, sub, title, size }) {
  return (
    <span className="stat" title={title}>
      <ResourceIcon type={type} variant={variant} size={size} title={title} />
      <span className="stat__value">{value}</span>
      {sub != null && <span className="stat__sub">{sub}</span>}
    </span>
  );
}
