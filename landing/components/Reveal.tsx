'use client'

import { useEffect } from 'react'

export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('did-enter')
        observer.unobserve(entry.target)
      }
    }, {threshold: 0.12})
    document.querySelectorAll('.manual, .platforms').forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [])
  return null
}
