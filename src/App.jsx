import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'

const Homelab = lazy(() => import('./pages/Homelab'))

function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path='/' element={<Home />}></Route>
        <Route path='/terminal' element={<Home />}></Route>
        <Route path='/experience/:slug' element={<Home />}></Route>
        <Route path='/projects/:slug' element={<Home />}></Route>
        <Route path='/homelab' element={<Homelab screen='computer' />}></Route>
        <Route path='/homelab/projects/:project' element={<Homelab screen='project' />}></Route>
        <Route path='/homelab/containers' element={<Homelab screen='containers' />}></Route>
        <Route path='/homelab/containers/:project/:name' element={<Homelab screen='container' />}></Route>
      </Routes>
    </Suspense>
  )
}

export default App
