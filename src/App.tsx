import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-blue-800 mb-4">
          🚚 QR Entrega
        </h1>
        <p className="text-slate-600 mb-8">
          Rastreio e Comprovante de Entrega em Tempo Real
        </p>
        <button
          onClick={() => setCount((count) => count + 1)}
          className="px-6 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition"
        >
          Contador: {count}
        </button>
        <p className="mt-8 text-sm text-slate-500">
          Fase 0: Setup Inicial - Em Progresso
        </p>
      </div>
    </div>
  )
}

export default App
