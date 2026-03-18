import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

interface Rifa {
  id: string
  title: string
  description: string
  image_url: string
  price: number
  total_tickets: number
  tickets_sold: number
  status: string
  end_date: string
  creator_name: string
}

export default function Home() {
  const [rifas, setRifas] = useState<Rifa[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/rifas')
      .then(res => res.json())
      .then(data => {
        setRifas(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl p-12 mb-12">
        <h1 className="text-4xl font-bold mb-4">🎫 Participe de Rifas Online</h1>
        <p className="text-xl text-emerald-100">Compre bilhetes, concorra a prêmios e realize sorteios de forma transparente!</p>
      </div>

      {/* Rifas Grid */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Rifas Ativas</h2>
      
      {rifas.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-xl">Nenhuma rifa ativa no momento</p>
          <p className="mt-2">Que tal criar a primeira?</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rifas.map(rifa => (
            <Link
              key={rifa.id}
              to={`/rifa/${rifa.id}`}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <img
                src={rifa.image_url || 'https://images.unsplash.com/photo-1606167668584-78701c57f13d?w=400&h=200&fit=crop'}
                alt={rifa.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800">{rifa.title}</h3>
                <p className="text-gray-600 mt-2 line-clamp-2">{rifa.description}</p>
                
                <div className="mt-4 flex justify-between items-center">
                  <div>
                    <span className="text-2xl font-bold text-emerald-600">R$ {rifa.price.toFixed(2)}</span>
                    <span className="text-gray-500 text-sm ml-1">/ bilhete</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {rifa.tickets_sold}/{rifa.total_tickets} vendidos
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-3 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all"
                    style={{ width: `${(rifa.tickets_sold / rifa.total_tickets) * 100}%` }}
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">{rifas.length}</div>
          <div className="text-gray-500 mt-1">Rifas Ativas</div>
        </div>
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">{rifas.reduce((a, r) => a + r.tickets_sold, 0)}</div>
          <div className="text-gray-500 mt-1">Bilhetes Vendidos</div>
        </div>
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">R$ {rifas.reduce((a, r) => a + (r.price * r.tickets_sold), 0).toFixed(2)}</div>
          <div className="text-gray-500 mt-1">Em Prêmios</div>
        </div>
        <div className="bg-white rounded-xl p-6 text-center shadow-sm">
          <div className="text-3xl font-bold text-emerald-600">100%</div>
          <div className="text-gray-500 mt-1">Sorteios Transparentes</div>
        </div>
      </div>
    </div>
  )
}
