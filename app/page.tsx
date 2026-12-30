import HomeSwitch from './HomeSwitch'
import './components/home-canvas.css'

// The home is the scroll home (see HomeSwitch). The old canvas homes (PortfolioCanvas,
// HomeCanvas) stay in the code and on the legacy-v1 branch.
export default function Home() {
  return <HomeSwitch />
}
