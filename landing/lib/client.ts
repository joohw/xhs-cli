export function isXhsCliClient(): boolean {
  return typeof window !== 'undefined'
    && '__XHS_CLI__' in window
    && window.__XHS_CLI__ === true
}
