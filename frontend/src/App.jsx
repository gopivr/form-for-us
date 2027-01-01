import React, { useMemo } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import AuthJourney from './ref/AuthJourney'
import ErrorBoundary from './ref/ErrorBoundary'
import { createBackendAdapter } from './ref/backendAdapter'
import FarmDetails from './pages/FarmDetails'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { ProductProvider } from './context/ProductContext'
import { ImageModalProvider } from './context/ImageModalContext'
import { NotificationProvider } from './context/NotificationContext'
import { I18nProvider } from './context/I18nContext'
import ImageModal from './components/common/ImageModal'

function FarmDetailsRoute() {
  return (
    <div className="min-h-screen bg-[#f6f9f5] text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex min-h-[68px] max-w-[1328px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-extrabold text-forest hover:bg-mint transition-colors"
          >
            <ArrowLeft size={16} className="text-brand" />
            Back to Dashboard
          </Link>
          <Link to="/" className="font-display text-2xl font-bold tracking-[-.04em] text-forest">
            farm<span className="text-brand">for</span>us<span className="text-[#13a171]">.</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1328px] px-4 py-6 sm:px-8 lg:px-12">
        <FarmDetails />
      </main>
    </div>
  )
}

function App() {
  const adapter = useMemo(() => createBackendAdapter(), [])

  return (
    <ErrorBoundary>
      <I18nProvider>
        <AuthProvider>
          <NotificationProvider>
            <ProductProvider>
              <CartProvider>
                <ImageModalProvider>
                  <Router>
                    <Routes>
                      <Route path="/" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="/auth" element={<AuthJourney preview={adapter} initialStage="login" />} />
                      <Route path="/roles" element={<AuthJourney preview={adapter} initialStage="roles" />} />
                      <Route path="/login" element={<AuthJourney preview={adapter} initialStage="login" />} />
                      <Route path="/register" element={<AuthJourney preview={adapter} initialStage="roles" initialAuthMode="register" />} />
                      <Route path="/home" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="/marketplace" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="/visit-farms" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="/farm-stays" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="/farm/:id" element={<FarmDetailsRoute />} />
                      <Route path="/profile" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="/owner" element={<AuthJourney preview={adapter} initialStage="market" />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                    <ImageModal />
                  </Router>
                </ImageModalProvider>
              </CartProvider>
            </ProductProvider>
          </NotificationProvider>
        </AuthProvider>
      </I18nProvider>
    </ErrorBoundary>
  )
}

export default App
