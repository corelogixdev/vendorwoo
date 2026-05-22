'use client'

import { useState, useEffect } from 'react'
import SupplierDashboard from '@/components/supplier/SupplierDashboard'

export default function SupplierDashboardPage() {
  const [stats, setStats] = useState(null)
  const [quotes, setQuotes] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, quotesRes] = await Promise.all([
          fetch('/api/supplier/statistics'),
          fetch('/api/supplier/quotes')
        ])

        if (statsRes.ok) {
          setStats(await statsRes.json())
        }
        if (quotesRes.ok) {
          setQuotes(await quotesRes.json())
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <SupplierDashboard stats={stats} quotes={quotes} isLoading={isLoading} />
      </div>
    </div>
  )
}
