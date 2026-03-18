import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { useState, useEffect, createContext, useContext } from 'react'
import Home from './pages/Home'
import RifaPage from './pages/RifaPage'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CreateRifa from './pages/CreateRifa'
import MyTickets from './pages/MyTickets'

// Auth Context
const AuthContext = createContext<{user: any, token: string | null, login: (t: string, u: any) => void, logout: () => void}>({
  user: null, token: null, login: () => {}, logout: () => {}
})

export const useAuth = () => useContext(AuthContext)

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('user') || 'null'))
  const location = useLocation()

  const login = (t: string, u: any) => {
    localStorage.setItem('token', t)
    localStorage.setItem('user', JSON.stringify(u))
    setToken(t)
    setUser(u)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold text-emerald-600">
              🎫 RifaFácil
            </Link>
            <nav className="flex gap-4 items-center">
              <Link to="/" className="text-gray-600 hover:text-emerald-600">Rifas</Link>
              {token ? (
                <>
                  <Link to="/dashboard" className="text-gray-600 hover:text-emerald-600">Dashboard</Link>
                  <Link to="/meus-bilhetes" className="text-gray-600 hover:text-emerald-600">Meus Bilhetes</Link>
                  <span className="text-gray-500">|</span>
                  <span className="text-gray-700">{user?.name}</span>
                  <button onClick={logout} className="text-red-500 hover:text-red-700">Sair</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-600 hover:text-emerald-600">Entrar</Link>
                  <Link to="/register" className="bg-emerald-500 text-white px-4 py-2 rounded-lg hover:bg-emerald-600">Cadastrar</Link>
                </>
              )}
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/rifa/:id" element={<RifaPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/criar-rifa" element={<CreateRifa />} />
            <Route path="/meus-bilhetes" element={<MyTickets />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-gray-400">© 2026 RifaFácil - Sistema de Rifas Online</p>
            <p className="text-gray-500 text-sm mt-2">Desenvolvido por To-Ligado.com</p>
          </div>
        </footer>
      </div>
    </AuthContext.Provider>
  )
}

export default App
