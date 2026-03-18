import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../App'

interface Rifa {
  id: string
  title: string
  price: number
  total_tickets: number
  tickets_sold: number
  status: string
  sold_count: number
}

export default function Dashboard() {
  const { user } = useAuth()
  const [rifas, setRifas] = useState<Rifa[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch('/api/my-rifas', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setRifas(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleDraw = async (rifaId: string) => {
    if (!confirm('Realizar o sorteio agora? Esta ação não pode ser desfeita.')) return

    const token = localStorage.getItem('token')
    const res = await fetch(`/api/rifas/${rifaId}/draw`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    })

    const data = await res.json()
    if (data.winner_ticket) {
      alert(`🎉 Ganhador: Bilhete #${data.winner_ticket}\nNome: ${data.winner_name}\nTelefone: ${data.winner_phone}`)
      // Reload
      const rifasRes = await fetch('/api/my-rifas', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setRifas(await rifasRes.json())
    } else {
      alert('Erro ao realizar sorteio: ' + (data.error || 'Erro desconhecido'))
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
    </div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Bem-vindo, {user?.name}!</p>
        </div>
        <Link
          to="/criar-rifa"
          className="bg-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-600"
        >
          + Criar Rifa
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">{rifas.length}</div>
          <div className="text-gray-500">Minhas Rifas</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">{rifas.filter(r => r.status === 'active').length}</div>
          <div className="text-gray-500">Ativas</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">{rifas.reduce((a, r) => a + (r.sold_count || r.tickets_sold), 0)}</div>
          <div className="text-gray-500">Bilhetes Vendidos</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">
            R$ {rifas.reduce((a, r) => a + (r.price * (r.sold_count || r.tickets_sold)), 0).toFixed(2)}
          </div>
          <div className="text-gray-500">Total Arrecadado</div>
        </div>
      </div>

      {/* Rifas List */}
      <h2 className="text-xl font-bold text-gray-800 mb-4">Minhas Rifas</h2>

      {rifas.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-gray-500">
          <p className="text-xl">Você ainda não tem rifas</p>
          <Link to="/criar-rifa" className="text-emerald-600 hover:underline mt-2 inline-block">
            Criar primeira rifa
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Título</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Preço</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Vendidos</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rifas.map(rifa => (
                <tr key={rifa.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link to={`/rifa/${rifa.id}`} className="text-emerald-600 hover:underline font-medium">
                      {rifa.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-gray-700">R$ {rifa.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-gray-700">
                    {rifa.sold_count || rifa.tickets_sold}/{rifa.total_tickets}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      rifa.status === 'active' ? 'bg-green-100 text-green-700' :
                      rifa.status === 'finished' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {rifa.status === 'active' ? 'Ativa' : rifa.status === 'finished' ? 'Finalizada' : rifa.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {rifa.status === 'active' && (rifa.sold_count || rifa.tickets_sold) > 0 && (
                      <button
                        onClick={() => handleDraw(rifa.id)}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-yellow-600"
                      >
                        🎲 Sortear
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
