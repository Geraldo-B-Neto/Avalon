/**
 * Contato — /contato
 * 🔌 Sanity: getContactPage() → CONTACT_QUERY (assuntos e textos); canais vêm de siteSettings.
 * 🔌 Supabase: envio em services/contact.js → tabela contact_messages.
 */
import { useContent } from '../hooks/useContent'
import { pageSeo } from '../data/seo'
import SEOHead from '../seo/SEOHead'
import { getContactFallback, getContactPage } from '../services/content'
import ContactChannels from '../components/contact/ContactChannels'
import ContactForm from '../components/contact/ContactForm'
import Faq from '../components/ui/Faq'

export default function ContactPage({ settings }) {
  const page = useContent(getContactPage, getContactFallback)
  return (
    <>
      <SEOHead {...pageSeo.contact} seo={page.seo} path="/contato" />
      <section className="container page-head" aria-labelledby="contact-title">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1 id="contact-title" className="page-title">
          {page.title.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="page-intro">{page.intro}</p>
      </section>

      <section className="container contact" aria-label="Formulário e canais">
        <ContactForm subjects={page.subjects} />
        <ContactChannels settings={settings} />
      </section>

      <section id="faq" className="container contact-faq" aria-labelledby="contact-faq-title">
        <h2 id="contact-faq-title" className="eyebrow">Perguntas frequentes</h2>
        <Faq items={settings.faq} />
      </section>
    </>
  )
}
