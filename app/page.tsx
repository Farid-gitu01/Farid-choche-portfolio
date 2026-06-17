import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Projects from '@/components/Projects'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'

export default function Page() {
  return (
    <AdminAuthProvider>
      <main className="w-full">
        <Navbar />
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
        <Footer />
      </main>
    </AdminAuthProvider>
  )
}
