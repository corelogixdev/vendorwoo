'use client'

import { useState, useEffect } from 'react'
import AvailableRFQList from '@/components/supplier/AvailableRFQList'

export default function SupplierRFQPage() {
  const [rfqs, setRfqs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState({ category: '' })

  useEffect(() => {
    const fetchRFQs = async () => {
      try {
        const query = new URLSearchParams(filters).toString()
        const response = await fetch(`/api/supplier/rfq?${query}`)
        if (response.ok) {
          const data = await response.json()
          setRfqs(data)
        }
      } catch (error) {
        console.error('Error fetching RFQs:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRFQs()
  }, [filters])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">Available RFQs</h1>
          <p className="text-muted-foreground mt-2">
            Browse and respond to product requests from buyers
          </p>
        </div>

        <AvailableRFQList rfqs={rfqs} isLoading={isLoading} />
      </div>
    </div>
  )
}
