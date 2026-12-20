'use client'

import { useSyncExternalStore } from 'react'
import { isXhsCliClient } from '@/lib/client'

// The extension sets the flag before page scripts run and it never changes.
const subscribe = () => () => {}

export default function OpenXhs() {
  const inClient = useSyncExternalStore(subscribe, isXhsCliClient, () => false)
  if (!inClient) return null

  return (
    <a className="skill-action" href="https://www.xiaohongshu.com/">
      打开小红书
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 12h16m-7-7 7 7-7 7" />
      </svg>
    </a>
  )
}
