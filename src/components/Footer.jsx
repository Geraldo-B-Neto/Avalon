import FitText from './ui/FitText'
import { socialIcons } from './ui/Icons'

const INFORMATION = [
  { label: 'About', href: '/sobre' },
  { label: 'Contact', href: '/contato' },
  { label: 'Track Order', href: '/rastrear-pedido' },
  { label: 'Size Guide', href: '/guia-de-medidas' },
  { label: 'Return and Refunds', href: '/trocas-e-devolucoes' },
  { label: 'Privacy Policy', href: '/politica-de-privacidade' },
  { label: 'Terms of Service', href: '/termos-de-servico' },
]
const DROPS = [
  { label: 'Drop 1', href: '/drops/scorpion' },
  { label: 'Drop 2', href: '/drops/kingdoms' },
  { label: 'All Drops', href: '/drops' },
  { label: 'Catálogo', href: '/catalogo' },
]

function LinkList({ title, links }) {
  return (
    <nav className="footer__col" aria-label={title}>
      <h2 className="footer__heading">{title}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href}>{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function SocialLinks({ socials, size = 26, className = 'footer__social' }) {
  return (
    <ul className={className} aria-label="Redes sociais">
      {socials.map(({ network, url, label }) => {
        const Icon = socialIcons[network]
        return Icon ? (
          <li key={network}>
            <a href={url} target="_blank" rel="noreferrer" aria-label={label || network}>
              <Icon width={size} height={size} />
            </a>
          </li>
        ) : null
      })}
    </ul>
  )
}

export default function Footer({ settings }) {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="container footer__top">
        <div className="footer__cols">
          <LinkList title="Information" links={INFORMATION} />
          <LinkList title="Drops" links={DROPS} />
        </div>
        <SocialLinks socials={settings.socials} />
      </div>

      <div className="container">
        <FitText lines={['AVALON']} className="footer__logo" aria-hidden="true" />
      </div>

      <div className="footer__legal">
        <div className="container footer__legal-inner">
          <p>
            © {year} {settings.companyName} · CNPJ {settings.cnpj}
          </p>
          <ul className="footer__payments" aria-label="Meios de pagamento">
            {settings.paymentMethods.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
