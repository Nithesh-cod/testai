import { useEffect, useRef, useCallback } from 'react'
import useExecutionStore from '../store/executionStore'

export function useTestWebSocket(runId) {
  const wsRef = useRef(null)
  const { appendLog, setRunning, setProgress } = useExecutionStore()

  const connect = useCallback(() => {
    if (!runId) return
    const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api')
      .replace('https://', 'wss://')
      .replace('http://', 'ws://')
    wsRef.current = new WebSocket(`${base}/executor/ws/${runId}`)

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'log') appendLog(data)
        else if (data.type === 'progress') setProgress(data.percent)
        else if (data.type === 'complete') { setRunning(false); setProgress(100) }
      } catch {
        appendLog({ type: 'log', message: event.data, level: 'info' })
      }
    }
    wsRef.current.onclose = () => setRunning(false)
    wsRef.current.onerror = () => setRunning(false)
  }, [runId, appendLog, setRunning, setProgress])

  const disconnect = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
  }, [])

  useEffect(() => {
    connect()
    return disconnect
  }, [connect, disconnect])

  return { disconnect }
}
