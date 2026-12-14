import { Link } from 'react-router-dom';

export default function Button({ to, variant = '', small, block, className = '', children, type = 'button', ...rest }) {
  const classes = [
    'btn',
    variant && `btn--${variant}`,
    small && 'btn--small',
    block && 'btn--block',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const inner = <span className="btn__inner">{children}</span>;
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {inner}
    </button>
  );
}
