import { useCallback, useState } from 'react'
import { BagProvider } from './context/BagContext'
import { AuthProvider } from './context/AuthContext'
import { SiteProvider } from './context/SiteContext'
import { RouterProvider, useRouter } from './router'
import { useContent } from './hooks/useContent'
import { getAllProducts, getSiteSettings, getSiteSettingsFallback } from './services/content'
import { products as mockProducts } from './data/products'
import Header from './components/Header'
import Footer from './components/Footer'
import SearchOverlay from './components/SearchOverlay'
import BagDrawer from './components/BagDrawer'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import ProductPage from './pages/ProductPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import LegalPage from './pages/LegalPage'
import SizeGuidePage from './pages/SizeGuidePage'
import CheckoutPage from './pages/CheckoutPage'
import OrderConfirmedPage from './pages/OrderConfirmedPage'
import TrackingPage from './pages/TrackingPage'
import NotFoundPage from './pages/NotFoundPage'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/account/ProfilePage'
import OrdersPage from './pages/account/OrdersPage'
import OrderDetailPage from './pages/account/OrderDetailPage'
import AddressesPage from './pages/account/AddressesPage'
import SavedPage from './pages/account/SavedPage'
import AvalonConcierge from './components/concierge/AvalonConcierge'

/** Rota → página. Tabela de padrões em src/router.jsx. */
function renderPage({ name, params }, settings) {
  switch (name) {
    case 'home':
      return <HomePage />
    case 'catalog':
      return <CatalogPage mode="catalog" />
    case 'drops':
      return <CatalogPage mode="drops" />
    case 'drop':
      return <CatalogPage key={params.slug} mode="drops" dropSlug={params.slug} />
    case 'product':
      return <ProductPage key={params.slug} slug={params.slug} settings={settings} />
    case 'about':
      return <AboutPage settings={settings} />
    case 'contact':
      return <ContactPage settings={settings} />
    case 'legal':
      return <LegalPage key={params.slug} slug={params.slug} />
    case 'sizeGuide':
      return <SizeGuidePage />
    case 'checkout':
      return <CheckoutPage />
    case 'orderConfirmed':
      return <OrderConfirmedPage />
    case 'tracking':
      return <TrackingPage />
    case 'login':
      return <AuthPage initialMode="login" />
    case 'recover':
      return <AuthPage initialMode="recover" />
    case 'account':
      return <ProfilePage />
    case 'accountOrders':
      return <OrdersPage />
    case 'accountOrder':
      return <OrderDetailPage key={params.id} code={params.id} />
    case 'accountAddresses':
      return <AddressesPage />
    case 'accountSaved':
      return <SavedPage />
    default:
      return <NotFoundPage />
  }
}

function Shell() {
  const { route } = useRouter()
  const settings = useContent(getSiteSettings, getSiteSettingsFallback)
  const products = useContent(getAllProducts, () => mockProducts) // índice da busca
  const [searchOpen, setSearchOpen] = useState(false)
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  return (
    <SiteProvider value={settings}>
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <Header onSearch={() => setSearchOpen(true)} compact={route.name !== 'home'} />
      <main id="conteudo">{renderPage(route, settings)}</main>
      <Footer settings={settings} />
      <SearchOverlay open={searchOpen} onClose={closeSearch} products={products} />
      <BagDrawer />
      <AvalonConcierge products={products} />
    </SiteProvider>
  )
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <BagProvider>
          <Shell />
        </BagProvider>
      </AuthProvider>
    </RouterProvider>
  )
}
