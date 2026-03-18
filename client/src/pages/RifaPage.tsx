import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../App'

interface Rifa {
  id: string
  title: string
  description: string
  image_url: string
  price: number
  total_tickets: number
  tickets_sold: number
  status: string
  winner_ticket: number | null
  creator_name: string
  tickets: { number: number; status: string; buyer_name: string }[]
  prizes: { title: string; description: string; position: number }[]
}

export default function RifaPage() {
  const { id } = useParams()
  const { user, token } = useAuth()
  const [rifa, setRifa] = useState<Rifa | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [buying, setBuying] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`/api/rifas/${id}`)
      .then(res => res.json())
      .then(data => {
        setRifa(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const toggleTicket = (num: number) => {
    setSelected(prev => 
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    )
  }

  const buyTickets = async () => {
    if (!token) {
      setMessage('Faça login para comprar bilhetes')
      return
    }

    if (selected.length === 0) {
      setMessage('Selecione pelo menos um bilhete')
      return
    }

    setBuying(true)
    setMessage('')

    try {
      const res = await fetch('/api/tickets/buy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rifa_id: id,
          tickets: selected,
          buyer_name: user?.name,
          buyer_phone: user?.phone
        })
      })

      const data = await res.json()

      if (data.success) {
        setMessage(`✅ ${selected.length} bilhete(s) comprados! Total: R$ ${(selected.length * (rifa?.price || 0)).toFixed(2)}`)
        setSelected([])
        // Reload rifa
        const rifaRes = await fetch(`/api/rifas/${id}`)
        setRifa(await rifaRes.json())
      } else {
        setMessage(data.error || 'Erro ao comprar')
      }
    } catch {
      setMessage('Erro ao processar compra')
    }

    setBuying(false)
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
    </div>
  }

  if (!rifa) {
    return <div className="text-center py-12 text-gray-500">Rifa não encontrada</div>
  }

  const isFinished = rifa.status === 'finished'

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <img
          src={rifa.image_url || 'https://images.unsplash.com/photo-1606167668584-78701c57f13d?w=800&h=300&fit=crop'}
          alt={rifa.title}
          className="w-full h-64 object-cover"
        />
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-800">{rifa.title}</h1>
          <p className="text-gray-600 mt-2">{rifa.description}</p>
          
          <div className="mt-6 flex items-center gap-8">
            <div>
              <span className="text-3xl font-bold text-emerald-600">R$ {rifa.price.toFixed(2)}</span>
              <span className="text-gray-500 ml-1">/ bilhete</span>
            </div>
            <div className="text-gray-600">
              <span className="font-semibold">{rifa.tickets_sold}</span> de {rifa.total_tickets} vendidos
            </div>
            {isFinished && rifa.winner_ticket && (
              <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg font-semibold">
                🏆 Ganhador: Bilhete #{rifa.winner_ticket}
              </div>
            )}
          </div>

          {/* Prizes */}
          {rifa.prizes && rifa.prizes.length > 0 && (
            <div className="mt-6 bg-yellow-50 rounded-lg p-4">
              <h3 className="font-bold text-yellow-800 mb-2">🎁 Prêmios</h3>
              <ul className="space-y-1">
                {rifa.prizes.map((prize, i) => (
                  <li key={i} className="text-yellow-700">
                    <span className="font-semibold">{i + 1}º</span> - {prize.title}
                    {prize.description && <span className="text-yellow-600 ml-2">({prize.description})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Progress */}
          <div className="mt-6">
            <div className="bg-gray-200 rounded-full h-3">
              <div
                className="bg-emerald-500 h-3 rounded-full transition-all"
                style={{ width: `${(rifa.tickets_sold / rifa.total_tickets) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Selection */}
      {!isFinished && (
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Selecione seus bilhetes</h2>
          
          <div className="grid grid-cols-10 gap-1">
            {rifa.tickets.map(ticket => {
              const isAvailable = ticket.status === 'available'
              const isSelected = selected.includes(ticket.number)
              
              return (
                <button
                  key={ticket.number}
                  onClick={() => isAvailable && toggleTicket(ticket.number)}
                  disabled={!isAvailable}
                  className={`
                    p-2 text-sm font-medium rounded transition-colors
                    ${!isAvailable ? 'bg-red-100 text-red-400 cursor-not-allowed' : 
                      isSelected ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-emerald-100 text-gray-700'}
                  `}
                  title={isAvailable ? `Bilhete #${ticket.number}` : `Vendido para ${ticket.buyer_name}`}
                >
                  {ticket.number}
                </button>
              )
            })}
          </div>

          {/* Selected Info */}
          {selected.length > 0 && (
            <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-semibold">{selected.length} bilhete(s) selecionado(s)</span>
                  <div className="text-sm text-gray-600">
                    Números: {selected.sort((a, b) => a - b).join(', ')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-600">
                    R$ {(selected.length * rifa.price).toFixed(2)}
                  </div>
                  <button
                    onClick={buyTickets}
                    disabled={buying}
                    className="mt-2 bg-emerald-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-emerald-600 disabled:bg-gray-400"
                  >
                    {buying ? 'Processando...' : 'Comprar'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {message && (
            <div className={`mt-4 p-4 rounded-lg ${message.startsWith('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="mt-4 flex gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 rounded"></div>
          <span>Disponível</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-emerald-500 rounded"></div>
          <span>Selecionado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-100 rounded"></div>
          <span>Vendido</span>
        </div>
      </div>
    </div>
  )
}
