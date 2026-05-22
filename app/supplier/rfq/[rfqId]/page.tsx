'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import QuoteSubmissionForm from '@/components/supplier/QuoteSubmissionForm'
import { Card } from '@/components/ui/card'

export default function RFQDetailPage() {
  const params = useParams()
  const rfqId = params.rfqId as string
  const [rfq, setRfq] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchRFQ = async () => {
      try {
        const response = await fetch(`/api/supplier/rfq/${rfqId}`)
        if (response.ok) {
          const data = await response.json()
          setRfq(data)
        }
      } catch (error) {
        console.error('Error fetching RFQ:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchRFQ()
  }, [rfqId])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="h-96 bg-muted animate-pulse" />
        </div>
      </div>
    )
  }

  if (!rfq) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">RFQ not found</p>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="grid grid-cols-3 gap-8">
          {/* RFQ Details */}
          <div className="col-span-2">
            <Card className="p-6 mb-6">
              <h1 className="text-3xl font-bold mb-4">{rfq.referenceNo}</h1>
              
              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm text-muted-foreground">Product Category</p>
                  <p className="text-lg font-semibold">{rfq.productCategory}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Product Description</p>
                  <p className="text-base">{rfq.productDescription}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Quantity Needed</p>
                    <p className="text-lg font-semibold">{rfq.quantityNeeded.toLocaleString()} units</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Delivery Timeline</p>
                    <p className="text-lg font-semibold">{rfq.deliveryTimeline}</p>
                  </div>
                </div>

                {rfq.specialRequirements && (
                  <div>
                    <p className="text-sm text-muted-foreground">Special Requirements</p>
                    <p className="text-base">{rfq.specialRequirements}</p>
                  </div>
                )}

                {rfq.priceEstimate && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">AI Price Estimate</p>
                    <p className="text-2xl font-bold text-blue-600">
                      ${rfq.priceEstimate.estimatedUnitPrice.toFixed(2)}/unit
                    </p>
                    <p className="text-sm text-blue-600 mt-1">
                      Confidence: {rfq.priceEstimate.confidenceScore}%
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t pt-6">
                <p className="text-sm text-muted-foreground">From {rfq.buyer.companyName}</p>
                <p className="text-sm text-muted-foreground">{rfq.buyer.country}</p>
              </div>
            </Card>
          </div>

          {/* Quote Form */}
          <div>
            <QuoteSubmissionForm rfqId={rfqId} />
          </div>
        </div>
      </div>
    </div>
  )
}
