'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AlertCircle, Plus, TrendingUp, Clock, CheckCircle, AlertIcon } from 'lucide-react'

interface RFQ {
  id: string
  referenceNo: string
  productCategory: string
  status: string
  createdAt: string
  quantityNeeded: number
  quotes: any[]
}

interface Statistics {
  totalRFQs: number
  activeRFQs: number
  quotesReceived: number
  completedRFQs: number
}

const STATUS_COLORS: { [key: string]: string } = {
  DRAFT: 'bg-gray-100 text-gray-800',
  ADMIN_REVIEW: 'bg-blue-100 text-blue-800',
  SUPPLIERS_ASSIGNED: 'bg-indigo-100 text-indigo-800',
  AWAITING_QUOTES: 'bg-yellow-100 text-yellow-800',
  QUOTES_RECEIVED: 'bg-green-100 text-green-800',
  QUOTE_SELECTED: 'bg-purple-100 text-purple-800',
  IN_PROGRESS: 'bg-orange-100 text-orange-800',
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

const STATUS_LABELS: { [key: string]: string } = {
  DRAFT: 'Draft',
  ADMIN_REVIEW: 'Under Review',
  SUPPLIERS_ASSIGNED: 'Suppliers Assigned',
  AWAITING_QUOTES: 'Awaiting Quotes',
  QUOTES_RECEIVED: 'Quotes Received',
  QUOTE_SELECTED: 'Quote Selected',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export function BuyerDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statistics, setStatistics] = useState<Statistics>({
    totalRFQs: 0,
    activeRFQs: 0,
    quotesReceived: 0,
    completedRFQs: 0,
  })
  const [recentRFQs, setRecentRFQs] = useState<RFQ[]>([])

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch statistics
      const statsResponse = await fetch('/api/buyer/statistics')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStatistics(statsData)
      }

      // Fetch recent RFQs
      const rfqsResponse = await fetch('/api/buyer/rfqs?limit=10&offset=0')
      if (rfqsResponse.ok) {
        const rfqsData = await rfqsResponse.json()
        setRecentRFQs(rfqsData.rfqs || [])
      }
    } catch (err) {
      setError('Failed to load dashboard data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Buyer Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your RFQs and track supplier responses</p>
        </div>
        <Link href="/buyer/rfq/new">
          <Button className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            New RFQ
          </Button>
        </Link>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-8 flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Total RFQs</h3>
            <TrendingUp className="w-5 h-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{statistics.totalRFQs}</p>
          <p className="text-xs text-gray-500 mt-2">All time requests</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Active RFQs</h3>
            <Clock className="w-5 h-5 text-yellow-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{statistics.activeRFQs}</p>
          <p className="text-xs text-gray-500 mt-2">In progress</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Quotes Received</h3>
            <AlertIcon className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{statistics.quotesReceived}</p>
          <p className="text-xs text-gray-500 mt-2">Awaiting decision</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-600">Completed</h3>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{statistics.completedRFQs}</p>
          <p className="text-xs text-gray-500 mt-2">Finished sourcing</p>
        </Card>
      </div>

      {/* Recent RFQs */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6">Recent RFQs</h2>

        {recentRFQs.length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-gray-600 mb-4">No RFQs created yet.</p>
            <Link href="/buyer/rfq/new">
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="w-4 h-4 mr-2" />
                Create Your First RFQ
              </Button>
            </Link>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Reference</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Quantity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Quotes</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentRFQs.map((rfq) => (
                    <tr key={rfq.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-indigo-600">{rfq.referenceNo}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{rfq.productCategory}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{rfq.quantityNeeded.toLocaleString()} units</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[rfq.status] || 'bg-gray-100 text-gray-800'}`}>
                          {STATUS_LABELS[rfq.status] || rfq.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{rfq.quotes.length}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{new Date(rfq.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/buyer/rfq/${rfq.id}`)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
