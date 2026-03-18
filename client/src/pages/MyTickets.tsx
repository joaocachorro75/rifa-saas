import { useState, useEffect } from 'react'

interface Ticket {
  id: string
  rifa_id: string
  rifa_title: string
  rifa_status: string
  number: number
  price: number
  purchased_at: string
  image_url: string
}

export default function MyTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    fetch('/api/my-tickets', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setTickets(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
    </div>
  }

  // Group by rifa
  const grouped: Record<string, Ticket[]> = {}
  tickets.forEach(t => {
    if (!grouped[t.rifa_id]) grouped[t.rifa_id] = []
    grouped[t.rifa_id].push(t)
  })

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Meus Bilhetes</h1>

      {tickets.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center text-gray-500">
          <p className="text-xl">Você ainda não comprou bilhetes</p>
          <a href="/" className="text-emerald-600 hover:underline mt-2 inline-block">
            Ver rifas disponíveis
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([rifaId, rifaTickets]) => (
            <div key={rifaId} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{rifaTickets[0].rifa_title}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {rifaTickets.length} bilhete(s) • R$ {rifaTickets.reduce((a, t) => a + t.price, 0).toFixed(2)} total
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  rifaTickets[0].rifa_status === 'active' ? 'bg-green-100 text-green-700' :
                  rifaTickets[0].rifa_status === 'finished' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {rifaTickets[0].rifa_status === 'active' ? 'Em andamento' : 
                   rifaTickets[0].rifa_status === 'finished' ? 'Finalizada' : rifaTickets[0].rifa_status}
                </span>
              </div>
              
              <div className="p-6">
                <div className="flex flex-wrap gap-2">
                  {rifaTickets.map(ticket => (
                    <div
                      key={ticket.id}
                      className="bg-emerald-100 text-emerald-800 px-4 py-2 rounded-lg font-semibold"
                    >
                      #{ticket.number}
                    </div>
                  ))}
                </div>
                
                <p className="text-xs text-gray-400 mt-4">
                  Comprado em {new Date(rifaTickets[0].purchased_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
