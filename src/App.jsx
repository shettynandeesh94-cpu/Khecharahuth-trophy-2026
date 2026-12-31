import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Timeline from './components/Timeline'
import Prizes from './components/Prizes'
import Rules from './components/Rules'
import RegistrationWizard from './components/RegistrationWizard'
import ContactFooter from './components/ContactFooter'
import PosterModal from './components/PosterModal'
import AdminPanel from './components/AdminPanel'
import NewYearWish from './components/NewYearWish'

export default function App() {
  const [posterOpen, setPosterOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenAdmin={() => setAdminOpen(true)} />
      <NewYearWish />

      <main className="flex-1">
        <Hero onOpenPoster={() => setPosterOpen(true)} />
        <Timeline />
        <Prizes />
        <Rules />
        <RegistrationWizard />
      </main>

      <ContactFooter onOpenAdmin={() => setAdminOpen(true)} />

      <PosterModal open={posterOpen} onClose={() => setPosterOpen(false)} />
      <AdminPanel open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  )
}
