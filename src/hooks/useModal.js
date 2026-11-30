// Modal motion, scroll lock and focus

import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { getLenis } from './useSmoothScroll'

const FOCUSABLE = 'button:not([disabled]), [href], video[controls]'

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useModal({ open, overlayRef, shellRef, focusRef, onClose, onClosed }) {
  const onClosedRef = useRef(onClosed)
  useEffect(() => {
    onClosedRef.current = onClosed
  }, [onClosed])

  useLayoutEffect(() => {
    const overlay = overlayRef.current
    const shell = shellRef.current
    if (!overlay || !shell) return undefined

    const calm = reduced()
    gsap.killTweensOf([overlay, shell])

    if (open) {
      gsap.fromTo(
        overlay,
        { opacity: 0 },
        { opacity: 1, duration: calm ? 0 : 0.35, ease: 'power2.out' },
      )
      gsap.fromTo(
        shell,
        { opacity: 0, y: calm ? 0 : 26, scale: calm ? 1 : 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: calm ? 0 : 0.55, ease: 'power3.out' },
      )
      return undefined
    }

    const out = gsap.timeline({ onComplete: () => onClosedRef.current?.() })
    out
      .to(
        shell,
        {
          opacity: 0,
          y: calm ? 0 : 14,
          scale: calm ? 1 : 0.99,
          duration: calm ? 0 : 0.26,
          ease: 'power2.in',
        },
        0,
      )
      .to(overlay, { opacity: 0, duration: calm ? 0 : 0.3, ease: 'power2.in' }, calm ? 0 : 0.04)
    return () => out.kill()
  }, [open, overlayRef, shellRef])

  useEffect(() => {
    const wasStopped = getLenis()?.isStopped
    document.documentElement.setAttribute('data-scroll-locked', '')
    getLenis()?.stop()
    return () => {
      document.documentElement.removeAttribute('data-scroll-locked')
      if (!wasStopped) getLenis()?.start()
    }
  }, [])

  useEffect(() => {
    const shell = shellRef.current
    if (!shell) return undefined
    const keep = (e) => {
      const scroller = e.target.closest?.('[data-lenis-prevent]')
      if (scroller && scroller.scrollHeight > scroller.clientHeight) e.stopPropagation()
    }
    shell.addEventListener('touchmove', keep, { passive: true })
    shell.addEventListener('wheel', keep, { passive: true })
    return () => {
      shell.removeEventListener('touchmove', keep)
      shell.removeEventListener('wheel', keep)
    }
  }, [shellRef])

  useEffect(() => {
    const previous = document.activeElement
    focusRef.current?.focus({ preventScroll: true })
    return () => {
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [focusRef])

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!document.fullscreenElement) onClose()
        return
      }
      if (e.key !== 'Tab') return
      const shell = shellRef.current
      if (!shell) return
      const items = [...shell.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const here = document.activeElement
      const inside = shell.contains(here)
      if (e.shiftKey && (here === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && ((here === last && here.tagName !== 'VIDEO') || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }

    const onFocusIn = (e) => {
      if (shellRef.current?.contains(e.target)) return
      focusRef.current?.focus({ preventScroll: true })
    }

    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [open, onClose, shellRef, focusRef])
}
