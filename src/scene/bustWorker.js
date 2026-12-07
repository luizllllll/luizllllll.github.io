import { sampleBust } from './bust'

// Amostra a superfície fora da thread principal para não travar o carregamento.
self.onmessage = (e) => {
  const data = sampleBust(e.data.count)
  self.postMessage(data, [data.buffer])
}
