'use client'

import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface AdminDashboardProps {
  overview?: any
  analytics?: any
  isLoading: boolean
}

export default function AdminDashboard({ overview, analytics, isLoading }: AdminDashboardProps) {
  const router = useRouter()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="h-24 bg-muted animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Card className="h-96 bg-muted animate-pulse" />
          <Card className="h-96 bg-muted animate-pulse" />
        </div>
      </div>
    )
  }

  const metrics = [
    {
      label: 'Total Buyers',
      value: overview?.totalBuyers || 0,
      color: 'bg-blue-50'
    },
    {
      label: 'Active Suppliers',
      value: overview?.totalSuppliers || 0,
      color: 'bg-green-50'
    },
    {
      label: 'Active RFQs',
      value: overview?.activeRFQs || 0,
      color: 'bg-purple-50'
    },
    {
      label: 'Pending RFQs',
      value: overview?.pendingRFQs || 0,
      color: 'bg-orange-50'
    },
    {
      label: 'Completed RFQs',
      value: overview?.completedRFQs || 0,
      color: 'bg-green-100'
    },
    {
      label: 'Total Quotes',
      value: overview?.totalQuotes || 0,
      color: 'bg-indigo-50'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">System overview and key metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-6 gap-4">
        {metrics.map((metric, idx) => (
          <Card key={idx} className={`p-4 ${metric.color}`}>
            <p className="text-xs text-muted-foreground mb-2">{metric.label}</p>
            <p className="text-2xl font-bold">{metric.value}</p>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button onClick={() => router.push('/admin/rfq-queue')}>
          Manage RFQs
        </Button>
        <Button onClick={() => router.push('/admin/suppliers')}>
          Manage Suppliers
        </Button>
        <Button variant="outline" onClick={() => router.push('/admin/analytics')}>
          View Analytics
        </Button>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-2 gap-6">
        {/* RFQ Statistics */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">RFQ Performance</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-muted-foreground">RFQ Volume</p>
              <p className="text-2xl font-bold">{analytics?.rfqVolume || 0}</p>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground mb-2">Quote Selection Rate</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: `${analytics?.quoteSelectionRate || 0}%`
                  }}
                />
              </div>
              <p className="text-sm mt-1">{analytics?.quoteSelectionRate || 0}%</p>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground mb-2">Completion Rate</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{
                    width: `${analytics?.completionRate || 0}%`
                  }}
                />
              </div>
              <p className="text-sm mt-1">{analytics?.completionRate || 0}%</p>
            </div>
          </div>
        </Card>

        {/* Supplier Statistics */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Supplier Performance</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-muted-foreground">Quote Volume</p>
              <p className="text-2xl font-bold">{analytics?.quoteVolume || 0}</p>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground mb-2">Response Rate</p>
              <p className="text-lg font-semibold">{analytics?.supplierResponseRate || 0}%</p>
            </div>
            <div className="border-t pt-4">
              <p className="text-muted-foreground mb-2">Avg Quote Time</p>
              <p className="text-lg font-semibold">{analytics?.averageQuoteTimeHours || 24} hours</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Category Distribution */}
      {analytics?.categoryDistribution && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">RFQ Distribution by Category</h2>
          <div className="space-y-3">
            {Object.entries(analytics.categoryDistribution).map(([category, count]) => (
              <div key={category} className="flex items-center justify-between">
                <p className="text-sm">{category}</p>
                <div className="flex items-center gap-2">
                  <div className="w-40 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${(count as number / (analytics?.rfqVolume || 1)) * 100}%`
                      }}
                    />
                  </div>
                  <p className="text-sm font-semibold w-10">{count}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
