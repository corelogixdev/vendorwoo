'use client'

import { useState, useEffect } from 'react'
import AdminDashboard from '@/components/admin/AdminDashboard'

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, analyticsRes] = await Promise.all([
          fetch('/api/admin/overview'),
          fetch('/api/admin/analytics')
        ])

        if (overviewRes.ok) {
          setOverview(await overviewRes.json())
        }
        if (analyticsRes.ok) {
          setAnalytics(await analyticsRes.json())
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
        <AdminDashboard overview={overview} analytics={analytics} isLoading={isLoading} />
      </div>
    </div>
  )
}
