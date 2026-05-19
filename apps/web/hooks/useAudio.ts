"use client"
import { useState, useEffect } from "react"
import { audio }               from "@/lib/checkoutAudio"

export const useAudio = () => {
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem("nexastore_audio")
    if (saved !== null) setEnabled(saved === "true")
  }, [])

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    localStorage.setItem("nexastore_audio", String(next))
    if (next) audio.notify()
  }

  // Wrapped audio methods that respect enabled state
  const play = {
    addToCart:      () => enabled && audio.addToCart(),
    removeFromCart: () => enabled && audio.removeFromCart(),
    stepComplete:   () => enabled && audio.stepComplete(),
    processing:     () => enabled && audio.processing(),
    success:        () => enabled && audio.success(),
    failed:         () => enabled && audio.failed(),
    click:          () => enabled && audio.click(),
    focus:          () => enabled && audio.focus(),
    quantityUp:     () => enabled && audio.quantityUp(),
    quantityDown:   () => enabled && audio.quantityDown(),
    notify:         () => enabled && audio.notify(),
    type:           () => enabled && audio.type(),
  }

  return { enabled, toggle, play }
}