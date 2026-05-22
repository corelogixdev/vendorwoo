'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface RFQItem {
  id: string
  referenceNo: string
  productCategory: string
  productDescription: string
  quantityNeeded: number
  budgetRange?: string
  deliveryTimeline: string
  buyer: {
    companyName: string
    country: string
  }
  priceEstimate?: {
    estimatedUnitPrice: number
    confidenceScore: number
  }
  createdAt: string
}

interface AvailableRFQListProps {
  rfqs: RFQItem[]
  isLoading: boolean
}

export default function AvailableRFQList({ rfqs, isLoading }: AvailableRFQListProps) {
  const router = useRouter()

  if (isLoading) {
    return (
      <div className="grid gap-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="h-48 bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  if (rfqs.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground text-lg">No RFQs available at the moment</p>
        <p className="text-muted-foreground text-sm mt-2">Check back later for new opportunities</p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      {rfqs.map(rfq => (
        <Card key={rfq.id} className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium bg-blue-100 text-blue-800 px-3 py-1 rounded">
                  {rfq.productCategory}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(rfq.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-2xl font-semibold">{rfq.referenceNo}</h3>
            </div>
          </div>

          <p className="text-muted-foreground mb-4 line-clamp-2">{rfq.productDescription}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 py-4 border-y">
            <div>
              <p className="text-sm text-muted-foreground">Quantity</p>
              <p className="text-lg font-semibold">{rfq.quantityNeeded.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Budget</p>
              <p className="text-lg font-semibold">{rfq.budgetRange || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Delivery Timeline</p>
              <p className="text-lg font-semibold">{rfq.deliveryTimeline}</p>
            </div>
            {rfq.priceEstimate && (
              <div>
                <p className="text-sm text-muted-foreground">Estimated Price</p>
                <p className="text-lg font-semibold">
                  ${rfq.priceEstimate.estimatedUnitPrice.toFixed(2)}/unit
                </p>
                <p className="text-xs text-green-600">
                  {rfq.priceEstimate.confidenceScore}% confidence
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">From {rfq.buyer.companyName}</p>
              <p className="text-xs text-muted-foreground">{rfq.buyer.country}</p>
            </div>
            <Button
              onClick={() => router.push(`/supplier/rfq/${rfq.id}`)}
              className="gap-2"
            >
              View & Quote
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}
