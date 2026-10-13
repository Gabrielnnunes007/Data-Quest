import { useEffect, useRef } from 'react'
import { matchPath, useLocation } from 'react-router-dom'
import { useGame } from '@/features/game/GameProvider'
import { engine } from '@/services/engine'
import type { GameContent } from '@/services/content'
import { saveLastActivity } from '@/lib/lastActivity'

/** One pulse per minute of active study. */
const PULSE_MS = 60_000
/** No key, tap or scroll for this long: the player is not studying, pulses stop. */
const IDLE_MS = 120_000

/** Study screens and what they count as. Anything else (maps, shop, profile) is not study time. */
const STUDY_ROUTES: { pattern: string; activity: string; subject: (content: GameContent, id?: string) => string | null }[] = [
  { pattern: '/missao/:id', activity: 'mission', subject: (c, id) => subjectOfStage(c, c.missions.find((m) => m.id === id)?.stage_id) },
  { pattern: '/prova/:id', activity: 'exam', subject: (c, id) => subjectOfStage(c, id) },
  { pattern: '/boss/:id', activity: 'boss', subject: (c, id) => subjectOfStage(c, c.bosses.find((b) => b.id === id)?.stage_id) },
  { pattern: '/pratica/:id', activity: 'drill', subject: (c, id) => subjectOfStage(c, c.drills.find((d) => d.id === id)?.requires_stage_id) },
  { pattern: '/grimorio', activity: 'review', subject: () => null },
  { pattern: '/simulado/:id', activity: 'mock', subject: () => null },
  { pattern: '/desafio-diario', activity: 'daily', subject: () => null },
  { pattern: '/memoria', activity: 'review', subject: () => null },
  { pattern: '/memoria/portao/:id', activity: 'review', subject: (c, id) => subjectOfStage(c, id) },
]

function subjectOfStage(content: GameContent, stageId?: string | null): string | null {
  const stage = content.stages.find((s) => s.id === stageId)
  return content.campaigns.find((c) => c.id === stage?.campaign_id)?.subject_id ?? null
}

/**
 * Measures study time in the app. While a study screen is open, visible and
 * used (a key, a tap or a scroll in the last 2 minutes), it sends one pulse per
 * minute. The server keeps one row per player-minute, so two tabs, a reload or
 * a reconnect never count the same minute twice, and closing the app simply
 * stops the pulses: there is no open session to forget.
 */
export function StudyPulse() {
  const { content, act } = useGame()
  const { pathname } = useLocation()
  const lastInput = useRef(Date.now())
  const disabled = useRef(false)

  const route = STUDY_ROUTES.map((r) => ({ r, match: matchPath(r.pattern, pathname) })).find((x) => x.match)
  const activity = route?.r.activity ?? null
  const subject = route ? route.r.subject(content, route.match?.params.id) : null

  // Missions, exams, bosses and drills are what "continue where you stopped" points at.
  useEffect(() => {
    if (activity && ['mission', 'exam', 'boss', 'drill'].includes(activity)) saveLastActivity(pathname)
  }, [activity, pathname])

  useEffect(() => {
    const mark = () => { lastInput.current = Date.now() }
    const events = ['keydown', 'pointerdown', 'scroll', 'input'] as const
    events.forEach((e) => window.addEventListener(e, mark, { passive: true, capture: true }))
    return () => events.forEach((e) => window.removeEventListener(e, mark, { capture: true }))
  }, [])

  useEffect(() => {
    if (!activity || disabled.current) return
    lastInput.current = Date.now()
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - lastInput.current > IDLE_MS) return
      engine.recordStudyPulse(subject, activity)
        .then((res) => {
          // Only a pulse that completed the day has something to show (and to refresh).
          if (res.events?.length) void act(async () => res)
        })
        .catch((err: unknown) => {
          // Database without migration 0009: stop trying for this session.
          if (String(err).includes('record_study_pulse')) disabled.current = true
        })
    }, PULSE_MS)
    return () => window.clearInterval(timer)
  }, [activity, subject, act])

  return null
}
