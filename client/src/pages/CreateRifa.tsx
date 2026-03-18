import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function CreateRifa() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [price, setPrice] = useState('')
  const [totalTickets, setTotalTickets] = useState('100')
  const [endDate, setEndDate] = useState('')
  const [prizes, setPrizes] = useState([{ title: '', description: '' }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const addPrize = () => {
    setPrizes([...prizes, { title: '', description: '' }])
  }

  const updatePrize = (index: number, field: string, value: string) => {
    const newPrizes = [...prizes]
    newPrizes[index] = { ...newPrizes[index], [field]: value }
    setPrizes(newPrizes)
  }

  const removePrize = (index: number) => {
    setPrizes(prizes.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const token = localStorage.getItem('token')

    try {
      const res = await fetch('/api/rifas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          image_url: imageUrl,
          price: parseFloat(price),
          total_tickets: parseInt(totalTickets),
          end_date: endDate || null,
          prizes: prizes.filter(p => p.title)
        })
      })

      const data = await res.json()

      if (data.id) {
        navigate('/dashboard')
      } else {
        setError(data.error || 'Erro ao criar rifa')
      }
    } catch {
      setError('Erro de conexão')
    }

    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Criar Nova Rifa</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título da Rifa *</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            placeholder="Ex: iPhone 15 Pro Max"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            rows={3}
            placeholder="Descreva o prêmio e regras da rifa..."
          />
        </div>

        {/* Image URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL da Imagem</label>
          <input
            type="url"
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
            placeholder="https://..."
          />
        </div>

        {/* Price and Tickets */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preço do Bilhete *</label>
            <input
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              placeholder="10.00"
              step="0.01"
              min="0.01"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total de Bilhetes *</label>
            <input
              type="number"
              value={totalTickets}
              onChange={e => setTotalTickets(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              min="10"
              max="10000"
              required
            />
          </div>
        </div>

        {/* End Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Data de Encerramento</label>
          <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Prizes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Prêmios</label>
          {prizes.map((prize, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={prize.title}
                onChange={e => updatePrize(index, 'title', e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                placeholder={`${index + 1}º Prêmio`}
              />
              <input
                type="text"
                value={prize.description}
                onChange={e => updatePrize(index, 'description', e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                placeholder="Descrição"
              />
              {prizes.length > 1 && (
                <button
                  type="button"
                  onClick={() => removePrize(index)}
                  className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addPrize}
            className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
          >
            + Adicionar prêmio
          </button>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">{error}</div>
        )}

        {/* Preview */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm text-gray-600 mb-2">Prévia da arrecadação:</div>
          <div className="text-2xl font-bold text-emerald-600">
            R$ {(parseFloat(price || '0') * parseInt(totalTickets || '0')).toFixed(2)}
          </div>
          <div className="text-sm text-gray-500">
            {totalTickets} bilhetes × R$ {parseFloat(price || '0').toFixed(2)}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 text-white py-3 rounded-lg font-semibold hover:bg-emerald-600 disabled:bg-gray-400"
        >
          {loading ? 'Criando...' : 'Criar Rifa'}
        </button>
      </form>
    </div>
  )
}
