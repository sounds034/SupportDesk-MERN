import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { ToastContext } from './ToastContext.js'

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const Icon = toast?.type === 'error' ? CircleAlert : CheckCircle2

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
          <Icon size={19} aria-hidden="true" />
          <span>{toast.message}</span>
          <button className="icon-button toast-close" type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
            <X size={17} />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  )
}