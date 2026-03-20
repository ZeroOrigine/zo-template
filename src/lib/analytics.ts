// Plausible Analytics helper
export function trackEvent(eventName: string, props?: Record<string, string | number>) {
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible(eventName, { props })
  }
}

// Type declaration for window.plausible
declare global {
  interface Window {
    plausible: (eventName: string, options?: { props?: Record<string, string | number> }) => void
  }
}
