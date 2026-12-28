import HomeSwitch from './HomeSwitch'
import './components/home-canvas.css'

// The old infinite-canvas home (PortfolioCanvas) stays in the code and on the
// legacy-v1 branch; the redesigned board is the home page now. On the lab copy,
// HomeSwitch can show the scroll versions instead.
export default function Home() {
  return <HomeSwitch />
}
