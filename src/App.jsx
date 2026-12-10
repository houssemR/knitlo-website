import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Panel from './components/Panel';
import Charts from './components/Charts';
import Counter from './components/Counter';
import Market from './components/Market';
import Corner from './components/Corner';
import Giveaway from './components/Giveaway';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { useReveal } from './hooks';

/* One page, in the order a crafter meets the app: the promise, the journey
   from a first project to a payout (the heart of the page), who gives the
   stamp, then the tools in detail: charts, the counter, the Market, the
   fun corner and gifts. The download lives in the bar, the hero, the end
   of the journey and the footer rather than in a section of its own. */
export default function App() {
  useReveal();
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to the content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Journey />
        <Panel />
        <Charts />
        <Counter />
        <Market />
        <Corner />
        <Giveaway />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
