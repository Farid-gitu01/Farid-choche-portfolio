import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Projects from '@/components/Projects'
import Experience from '@/components/Experience'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'
import TechStackSection from '@/components/sections/TechStackSection'
import WorkingProjectsSection from '@/components/sections/WorkingProjectsSection'
import MyProgressSection from '@/components/sections/MyProgressSection'
import LearningAreaSection from '@/components/sections/LearningAreaSection'
import SocialShowcaseSection from '@/components/sections/SocialShowcaseSection'

export default function Page() {
  return (
    <AdminAuthProvider>
      <main className="w-full overflow-x-clip bg-[#0A0B0F] text-[#F5F7FA]">
        <Navbar />
        <Hero />
        <About />
        <Skills />
        <TechStackSection />
        <Projects />
        <WorkingProjectsSection />
        <MyProgressSection />
        <LearningAreaSection />
        <Experience />
        <SocialShowcaseSection />
        <Contact />
        <Footer />
      </main>
    </AdminAuthProvider>
  )
}
