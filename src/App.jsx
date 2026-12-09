import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Making from './components/Making'
import Pattern from './components/Pattern'
import Market from './components/Market'
import Counter from './components/Counter'
import Corner from './components/Corner'
import Proof from './components/Proof'
import Panel from './components/Panel'
import Giveaway from './components/Giveaway'
import Contact from './components/Contact'
import Footer from './components/Footer'

/* The order a crafter meets the app: make a piece, chart its pattern, count
   the rows, sell or buy the pattern, decorate your corner, prove it is handmade, give it away. The
   download lives in the header and in the footer rather than in a section
   of its own. */
function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main>
        <Hero />
        <Making />
        <Pattern />
        <Market />
        <Counter />
        <Corner />
        <Proof />
        <Panel />
        <Giveaway />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

export default App
