import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('farmforus UI ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f7faf6] p-6 text-[#13251e]">
          <div className="max-w-lg w-full rounded-3xl border border-[#e1e9e2] bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-bold text-[#064e3b] mb-2">Something went wrong</h1>
            <p className="text-sm text-[#52645a] mb-4">
              {this.state.error?.message || 'An unexpected rendering error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('fresveg_jwt_token')
                  localStorage.removeItem('fresveg_refresh_token')
                } catch {}
                window.location.href = '/'
              }}
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#087c53] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064e3b]"
            >
              Reload Home Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
