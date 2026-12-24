import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Projects from '@/components/Projects'
import AchievementsBar from '@/components/AchievementsBar'
import PortfolioArchiveDrawer from '@/components/PortfolioArchiveDrawer'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import { AdminAuthProvider } from '@/components/AdminAuthProvider'

export default function Page() {
  return (
    <AdminAuthProvider>
      <main className="w-full overflow-x-clip bg-[#070707] text-[#F5F5F5] selection:bg-[#FFD600] selection:text-[#090909]">
        <Navbar />
        <Hero />
        <About />
        <Projects />
        <AchievementsBar />
        <PortfolioArchiveDrawer />
        <Contact />
        <Footer />
      </main>
    </AdminAuthProvider>
  )
}
