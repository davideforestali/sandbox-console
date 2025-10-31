import { RouterProvider } from 'react-router-dom'
import { router } from './router'

// App keeps providers minimal; future providers (e.g. theming, query clients)
// can be added here without touching the entry point.
const App = () => {
  return <RouterProvider router={router} />
}

export default App

