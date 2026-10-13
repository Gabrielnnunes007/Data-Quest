import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider'
import { EventsProvider } from '@/features/events/EventsProvider'
import { GameProvider } from '@/features/game/GameProvider'
import { StudyLogProvider } from '@/features/study/StudyLogProvider'
import { AppLayout } from '@/layouts/AppLayout'
import { FullScreenLoader } from '@/components/ui/Misc'
import { isSupabaseConfigured } from '@/lib/supabase'
import { LoginPage } from '@/pages/LoginPage'
import { SetupPage } from '@/pages/SetupPage'
import { DashboardPage } from '@/pages/DashboardPage'

// Route-level code splitting: heavy screens (SQL engine, editor, charts) load on demand.
const RealmMapPage = lazy(() => import('@/pages/RealmMapPage'))
const TerritoryPage = lazy(() => import('@/pages/TerritoryPage'))
const StagePage = lazy(() => import('@/pages/StagePage'))
const MissionPage = lazy(() => import('@/pages/MissionPage'))
const ExamPage = lazy(() => import('@/pages/ExamPage'))
const BossBattlePage = lazy(() => import('@/pages/BossBattlePage'))
const QuestsPage = lazy(() => import('@/pages/QuestsPage'))
const ProgressPage = lazy(() => import('@/pages/ProgressPage'))
const HistoryPage = lazy(() => import('@/pages/HistoryPage'))
const ShopPage = lazy(() => import('@/pages/ShopPage'))
const AchievementsPage = lazy(() => import('@/pages/AchievementsPage'))
const InventoryPage = lazy(() => import('@/pages/InventoryPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const FinalDestinationPage = lazy(() => import('@/pages/FinalDestinationPage'))
const GrimorioPage = lazy(() => import('@/pages/GrimorioPage'))
const SimuladoPage = lazy(() => import('@/pages/SimuladoPage'))
const MockTestPage = lazy(() => import('@/pages/MockTestPage'))
const FraquezasPage = lazy(() => import('@/pages/FraquezasPage'))
const PraticaPage = lazy(() => import('@/pages/PraticaPage'))
const DrillPage = lazy(() => import('@/pages/DrillPage'))
const DesafioDiarioPage = lazy(() => import('@/pages/DesafioDiarioPage'))
const OfensivaPage = lazy(() => import('@/pages/OfensivaPage'))
const MemoriaPage = lazy(() => import('@/pages/MemoriaPage'))
const DungeonsPage = lazy(() => import('@/pages/DungeonsPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export function App() {
  if (!isSupabaseConfigured) return <SetupPage />
  return (
    <AuthProvider>
      <EventsProvider>
        <Gate />
      </EventsProvider>
    </AuthProvider>
  )
}

function Gate() {
  const { session, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (!session) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )
  }

  return (
    <GameProvider userId={session.user.id}>
      <StudyLogProvider>
        <Suspense fallback={<FullScreenLoader label="Carregando..." />}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="campanha" element={<RealmMapPage />} />
              <Route path="campanha/:campaignId" element={<TerritoryPage />} />
              <Route path="fase/:stageId" element={<StagePage />} />
              <Route path="missao/:missionId" element={<MissionPage />} />
              <Route path="prova/:stageId" element={<ExamPage />} />
              <Route path="boss/:bossId" element={<BossBattlePage />} />
              <Route path="missoes" element={<QuestsPage />} />
              <Route path="grimorio" element={<GrimorioPage />} />
              <Route path="simulado" element={<SimuladoPage />} />
              <Route path="simulado/:testId" element={<MockTestPage />} />
              <Route path="fraquezas" element={<FraquezasPage />} />
              <Route path="pratica" element={<PraticaPage />} />
              <Route path="pratica/:drillId" element={<DrillPage />} />
              <Route path="desafio-diario" element={<DesafioDiarioPage />} />
              <Route path="ofensiva" element={<OfensivaPage />} />
              <Route path="memoria" element={<MemoriaPage />} />
              <Route path="memoria/portao/:stageId" element={<MemoriaPage />} />
              <Route path="masmorras" element={<DungeonsPage />} />
              <Route path="masmorras/:dungeonId" element={<DungeonsPage />} />
              <Route path="progresso" element={<ProgressPage />} />
              <Route path="historico" element={<HistoryPage />} />
              <Route path="loja" element={<ShopPage />} />
              <Route path="conquistas" element={<AchievementsPage />} />
              <Route path="inventario" element={<InventoryPage />} />
              <Route path="perfil" element={<ProfilePage />} />
              <Route path="first-data-job" element={<FinalDestinationPage />} />
              <Route path="login" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </StudyLogProvider>
    </GameProvider>
  )
}
