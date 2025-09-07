import { Routes, Route, Link } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import Signup from './pages/Signup'

function App() {
  return (
    <>
      
      <Routes>
        <Route path="/" element={<div style={{}}><h1>Home</h1><p>Welcome.</p><p><Link to="/login">Login</Link> · <Link to="/signup">Signup</Link></p></div>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </>
  )
}

export default App
