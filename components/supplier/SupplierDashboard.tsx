'use client'

import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface SupplierDashboardProps {
  stats?: any
  quotes: any[]
  isLoading: boolean
}

export default function SupplierDashboard({ stats, quotes, isLoading }: SupplierDashboardProps) {
  const router = useRouter()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="h-24 bg-muted animate-pulse" />
          ))}
        </div>
        <Card className="h-96 bg-muted animate-pulse" />
      </div>
    )
  }

  const statCards = [
    {
      label: 'Total Quotes Submitted',
      value: stats?.totalQuotesSubmitted || 0,
      color: 'bg-blue-50'
    },
    {
      label: 'Quotes Selected',
      value: stats?.quotesSelected || 0,
      color: 'bg-green-50'
    },
    {
      label: 'Response Rate',
      value: `${stats?.responseRate || 0}%`,
      color: 'bg-purple-50'
    },
    {
      label: 'Avg Lead Time',
      value: `${stats?.averageLeadTime || 0} days`,
      color: 'bg-orange-50'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-4xl font-bold text-foreground">Supplier Dashboard</h1>
        <p className="text-muted-foreground mt-2">Track your quotes and performance</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <Card key={idx} className={`p-6 ${card.color}`}>
            <p className="text-sm text-muted-foreground mb-2">{card.label}</p>
            <p className="text-3xl font-bold">{card.value}</p>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button onClick={() => router.push('/supplier/rfq')}>
          Browse RFQs
        </Button>
        <Button variant="outline" onClick={() => router.push('/supplier/profile')}>
          Edit Profile
        </Button>
      </div>

      {/* Quotes Table */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold">My Quotes</h2>
          <Button size="sm" variant="outline" onClick={() => router.push('/supplier/rfq')}>
            Submit New Quote
          </Button>
        </div>

        {quotes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No quotes submitted yet</p>
            <Button
              className="mt-4"
              onClick={() => router.push('/supplier/rfq')}
            >
              Browse Available RFQs
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">RFQ Reference</th>
                  <th className="text-left py-3 px-4 font-semibold">Buyer</th>
                  <th className="text-left py-3 px-4 font-semibold">Unit Price</th>
                  <th className="text-left py-3 px-4 font-semibold">Status</th>
                  <th className="text-left py-3 px-4 font-semibold">Submitted</th>
                  <th className="text-left py-3 px-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map(quote => (
                  <tr key={quote.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{quote.rfq.referenceNo}</td>
                    <td className="py-3 px-4">{quote.rfq.buyer.companyName}</td>
                    <td className="py-3 px-4 font-semibold">
                      ${quote.unitPrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded text-xs font-medium ${
                        quote.status === 'SELECTED'
                          ? 'bg-green-100 text-green-800'
                          : quote.status === 'SUBMITTED'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {quote.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">
                      {new Date(quote.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => router.push(`/supplier/quotes/${quote.id}`)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
