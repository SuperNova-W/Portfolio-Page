import { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Detail from './pages/Detail'
import Background from './components/Background'
import ScrollManager from './components/ScrollManager'

const Homelab = lazy(() => import('./pages/Homelab'))

function App() {
  return (
    <Suspense fallback={null}>
      <ScrollManager />
      <Background />
      <Routes>
        <Route path='/' element={<Home />}></Route>
        <Route path='/terminal' element={<Home />}></Route>
        <Route path='/experience/:slug' element={<Detail kind='experience' />}></Route>
        <Route path='/projects/:slug' element={<Detail kind='projects' />}></Route>
        <Route path='/homelab' element={<Homelab screen='computer' />}></Route>
        <Route path='/homelab/projects/:project' element={<Homelab screen='project' />}></Route>
        <Route path='/homelab/containers' element={<Homelab screen='containers' />}></Route>
        <Route path='/homelab/containers/:project/:name' element={<Homelab screen='container' />}></Route>
      </Routes>
    </Suspense>
  )
}

export default App
