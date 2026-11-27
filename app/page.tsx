import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Projects from '@/components/Projects'
import Experience from '@/components/Experience'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'

export default function Page() {
  return (
    <AdminAuthProvider>
      <main className="w-full overflow-x-clip bg-white text-[#111111]">
        <Navbar />
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
        <Footer />
      </main>
    </AdminAuthProvider>
  )
}
