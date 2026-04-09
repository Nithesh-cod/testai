import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'

export function useSupabaseQuery(table, query = {}) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        let q = supabase.from(table).select(query.select || '*')
        if (query.eq)
          Object.entries(query.eq).forEach(([k, v]) => { q = q.eq(k, v) })
        if (query.order)
          q = q.order(query.order, { ascending: query.ascending ?? false })
        if (query.limit) q = q.limit(query.limit)
        const { data: result, error: err } = await q
        if (err) throw err
        setData(result || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [table, JSON.stringify(query)])

  return { data, loading, error, refetch: () => {} }
}
