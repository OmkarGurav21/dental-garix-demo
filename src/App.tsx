import React from 'react'
import { QueueProvider, useQueue } from './context/QueueContext'
import { DemoNavbar } from './components/DemoNavbar'
import { PatientMobileView } from './components/views/PatientMobileView'
import { ReceptionDashboardView } from './components/views/ReceptionDashboardView'
import { WaitingRoomTvView } from './components/views/WaitingRoomTvView'
import { PatientRecordsView } from './components/views/PatientRecordsView'

const MainApp: React.FC = () => {
  const { activeView, isDark } = useQueue()

  return (
    <div className={`min-h-screen relative transition-colors duration-500 selection:bg-cyan-500/30 ${
      isDark 
        ? 'bg-[#080B10] text-slate-100 bg-grid-pattern' 
        : 'bg-[#F6F9FD] text-slate-900 bg-grid-pattern-light'
    }`}>
      <DemoNavbar />

      <main className="relative z-10">
        {activeView === 'patient' && <PatientMobileView />}
        {activeView === 'reception' && <ReceptionDashboardView />}
        {activeView === 'tv' && <WaitingRoomTvView />}
        {activeView === 'records' && <PatientRecordsView />}
      </main>
    </div>
  )
}

export function App() {
  return (
    <QueueProvider>
      <MainApp />
    </QueueProvider>
  )
}

export default App
