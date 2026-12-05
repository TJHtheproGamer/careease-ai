import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { PreferencesProvider } from './context/Preferences'
import { SystemStatusProvider } from './lib/SystemStatus'
import { AppShell } from './components/AppShell'
import Landing from './pages/Landing'
import Welcome from './pages/Welcome'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'
import Reminders from './pages/Reminders'
import AccessibilitySettings from './pages/AccessibilitySettings'
import {
  MediBridgeHub, MindMotionHub,
} from './pages/ModuleHubs'
const PrescriptionScanner = lazy(() => import('./pages/PrescriptionScanner'))
const VoiceAssistant = lazy(() => import('./pages/VoiceAssistant'))
const TermSimplifier = lazy(() => import('./pages/TermSimplifier'))
const RehabVision = lazy(() => import('./pages/RehabVision'))
const HealthyKitchen = lazy(() => import('./pages/HealthyKitchen'))
const MindGarden = lazy(() => import('./pages/mindgarden/MindGardenApp'))
const BrainGames = lazy(() => import('./pages/BrainGames'))
const BookAppointment = lazy(() => import('./pages/BookAppointment'))
const Caregiver = lazy(() => import('./pages/Caregiver'))
const MyAppointments = lazy(() => import('./pages/MyAppointments'))
const EmergencyMode = lazy(() => import('./pages/EmergencyMode'))
const ReportExplainer = lazy(() => import('./pages/ReportExplainer'))
const Profile = lazy(() => import('./pages/Profile'))
const TryLive = lazy(() => import('./pages/TryLive'))
const Impact = lazy(() => import('./pages/Impact'))
const Auth = lazy(() => import('./pages/Auth'))
const FamilySite = lazy(() => import('./pages/FamilySite'))

export default function App() {
  return (
    <PreferencesProvider>
      <SystemStatusProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/try" element={<Suspense fallback={<div className="stage min-h-dvh" />}><TryLive /></Suspense>} />
            <Route path="/signin" element={<Suspense fallback={<div className="min-h-dvh" />}><Auth mode="signin" /></Suspense>} />
            <Route path="/signup" element={<Suspense fallback={<div className="min-h-dvh" />}><Auth mode="signup" /></Suspense>} />
            {/* the caregiver site: family open it with a private link or code, no account needed */}
            <Route path="/family" element={<Suspense fallback={<div className="min-h-dvh" />}><FamilySite /></Suspense>} />
            <Route path="/family/:link" element={<Suspense fallback={<div className="min-h-dvh" />}><FamilySite /></Suspense>} />
            <Route path="/impact" element={<Suspense fallback={<div className="stage min-h-dvh" />}><Impact /></Suspense>} />
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/medibridge" element={<MediBridgeHub />} />
              <Route path="/medibridge/scan" element={<PrescriptionScanner />} />
              <Route path="/medibridge/reminders" element={<Reminders />} />
              <Route path="/medibridge/assistant" element={<VoiceAssistant />} />
              <Route path="/medibridge/report" element={<ReportExplainer />} />
              <Route path="/medibridge/book" element={<BookAppointment />} />
              <Route path="/medibridge/family" element={<Caregiver />} />
              <Route path="/medibridge/appointments" element={<MyAppointments />} />
              <Route path="/emergency" element={<EmergencyMode />} />
              <Route path="/terms" element={<TermSimplifier />} />
              <Route path="/translate" element={<Navigate to="/terms" replace />} />
              <Route path="/mind-motion" element={<MindMotionHub />} />
              <Route path="/mind-motion/rehab" element={<RehabVision />} />
              <Route path="/mind-motion/kitchen" element={<HealthyKitchen />} />
              <Route path="/mind-motion/garden/*" element={<MindGarden />} />
              <Route path="/mind-motion/brain" element={<BrainGames />} />
              <Route path="/accessibility" element={<AccessibilitySettings />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SystemStatusProvider>
    </PreferencesProvider>
  )
}
