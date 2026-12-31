import { useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import CourseDialog from './components/dialogs/CourseDialog.jsx'
import PreviewDialog from './components/dialogs/PreviewDialog.jsx'
import SignupDialog from './components/dialogs/SignupDialog.jsx'
import Hero from './components/hero/Hero.jsx'
import Nav from './components/Nav.jsx'
import Courses from './components/sections/Courses.jsx'
import FinalCta from './components/sections/FinalCta.jsx'
import Footer from './components/sections/Footer.jsx'
import Journey from './components/sections/Journey.jsx'
import Outcomes from './components/sections/Outcomes.jsx'
import Pricing from './components/sections/Pricing.jsx'
import Why from './components/sections/Why.jsx'
import { scrollToSection } from './lib/scroll.js'

export default function App() {
  const [dialog, setDialog] = useState(null) // { type: 'signup' | 'course' | 'preview', id }
  const [request, setRequest] = useState(null) // ask the hero to show a course

  const close = () => setDialog(null)
  const signUp = (interest = 'all') => setDialog({ type: 'signup', id: interest })
  const openCourse = (id) => setDialog({ type: 'course', id })
  const showInHero = (id) => {
    close()
    setRequest({ id, at: Date.now() })
    scrollToSection('home')
  }

  return (
    <MotionConfig reducedMotion="user">
      <Nav onStart={() => signUp()} />
      <main>
        <Hero suspended={dialog !== null} request={request} onPreview={() => setDialog({ type: 'preview' })} onCourse={openCourse} />
        <Courses onExplore={openCourse} />
        <Outcomes onExplore={openCourse} />
        <Why />
        <Journey />
        <Pricing onChoose={signUp} />
        <FinalCta onStart={() => signUp()} />
      </main>
      <Footer onExplore={openCourse} />

      {/* "wait" lets one dialog release focus before the next takes it */}
      <AnimatePresence mode="wait">
        {dialog?.type === 'signup' && <SignupDialog key="signup" interest={dialog.id} onClose={close} />}
        {dialog?.type === 'course' && (
          <CourseDialog key="course" id={dialog.id} onClose={close} onEnrol={signUp} onShowInHero={showInHero} />
        )}
        {dialog?.type === 'preview' && <PreviewDialog key="preview" onClose={close} />}
      </AnimatePresence>
    </MotionConfig>
  )
}
