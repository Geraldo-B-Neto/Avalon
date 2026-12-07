/** Botão com cantoneiras de mira fotográfica (canto inferior-esquerdo e superior-direito). */
export default function BracketButton({ href, children, size = 'md', className = '', ...rest }) {
  const cls = `bracket-btn bracket-btn--${size} ${className}`
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}
