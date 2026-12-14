/** Neon cyan border with a dark gradient inside and cut corners — the base shape of the whole UI. */
export default function Frame({ as: Tag = 'div', className = '', innerClassName = '', variant = '', children, style, ...rest }) {
  const variants = variant
    .split(' ')
    .filter(Boolean)
    .map((v) => `frame--${v}`)
    .join(' ');
  return (
    <Tag className={`frame ${variants} ${className}`} style={style} {...rest}>
      <div className={`frame__inner ${innerClassName}`}>{children}</div>
    </Tag>
  );
}
