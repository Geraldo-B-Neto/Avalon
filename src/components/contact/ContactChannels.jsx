import { SocialLinks } from '../Footer'

/** Canais diretos: e-mail, redes, horário e links rápidos para o FAQ. */
export default function ContactChannels({ settings }) {
  return (
    <aside className="channels" aria-label="Canais de atendimento">
      <div className="channels__block">
        <h2 className="eyebrow">E-mail</h2>
        <a href={`mailto:${settings.email}`} className="channels__email">{settings.email}</a>
      </div>
      <div className="channels__block">
        <h2 className="eyebrow">Redes</h2>
        <SocialLinks socials={settings.socials} size={22} className="channels__social" />
      </div>
      <div className="channels__block">
        <h2 className="eyebrow">Horário de atendimento</h2>
        <ul className="channels__list">
          {settings.serviceHours.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </div>
      <div className="channels__block">
        <h2 className="eyebrow">Links rápidos</h2>
        <ul className="channels__list channels__links">
          <li><a href="/rastrear-pedido">Rastrear pedido</a></li>
          <li><a href="/trocas-e-devolucoes">Trocas e devoluções</a></li>
          <li><a href="/guia-de-medidas">Guia de medidas</a></li>
          <li><a href="#faq-prazos">Prazos de envio</a></li>
          <li><a href="#faq-pagamento">Pagamento</a></li>
          <li><a href="#faq">Todas as perguntas</a></li>
        </ul>
      </div>
    </aside>
  )
}
