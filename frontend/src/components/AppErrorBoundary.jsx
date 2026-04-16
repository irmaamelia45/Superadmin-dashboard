import { Component } from 'react'

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message ?? 'Terjadi error tidak terduga pada aplikasi.',
    }
  }

  componentDidCatch(error) {
    // Keep message visible in UI while still logging full detail for debugging.
    console.error('App runtime error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
          <div className="w-full max-w-2xl rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
            <h1 className="font-bold text-rose-700">Aplikasi mengalami error</h1>
            <p className="mt-2 text-sm text-slate-700">
              {this.state.message}
            </p>
            <p className="mt-3 text-sm text-slate-500">
              Coba refresh browser. Jika masih sama, restart frontend (`npm run dev`) lalu coba lagi.
            </p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
