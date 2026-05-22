'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

interface QuoteSubmissionFormProps {
  rfqId: string
}

export default function QuoteSubmissionForm({ rfqId }: QuoteSubmissionFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    unitPrice: '',
    moq: '',
    deliveryTimeDays: '',
    leadTimeDays: '',
    certifications: [] as string[],
    paymentTerms: '',
    warrantyPeriod: '',
    currency: 'USD',
    notes: ''
  })

  const certificationOptions = ['ISO 9001', 'ISO 13485', 'CE Mark', 'RoHS', 'FDA', 'REACH']
  const paymentTermsOptions = [
    '30% deposit, 70% before shipment',
    '50/50 split payment',
    'T/T 100% before shipment',
    'L/C (Letter of Credit)'
  ]

  const handleCertificationChange = (cert: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.includes(cert)
        ? prev.certifications.filter(c => c !== cert)
        : [...prev.certifications, cert]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    if (!formData.unitPrice || parseFloat(formData.unitPrice) <= 0) {
      setError('Unit price must be greater than 0')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(`/api/supplier/quote/${rfqId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to submit quote')
      }

      setSuccess(true)
      setTimeout(() => {
        router.push('/supplier/quotes')
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit quote')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="p-6 bg-green-50 border-green-200">
        <p className="text-green-700 font-semibold">Quote submitted successfully!</p>
        <p className="text-green-600 text-sm mt-2">Redirecting to your quotes...</p>
      </Card>
    )
  }

  return (
    <Card className="p-6 sticky top-4">
      <h2 className="text-2xl font-bold mb-6">Submit Quote</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Pricing */}
        <div>
          <label className="block text-sm font-medium mb-2">Unit Price * (USD)</label>
          <Input
            type="number"
            step="0.01"
            required
            value={formData.unitPrice}
            onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: e.target.value }))}
            placeholder="0.00"
          />
        </div>

        {/* MOQ */}
        <div>
          <label className="block text-sm font-medium mb-2">Minimum Order Qty</label>
          <Input
            type="number"
            value={formData.moq}
            onChange={(e) => setFormData(prev => ({ ...prev, moq: e.target.value }))}
            placeholder="100"
          />
        </div>

        {/* Delivery Time */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Delivery (days)</label>
            <Input
              type="number"
              value={formData.deliveryTimeDays}
              onChange={(e) => setFormData(prev => ({ ...prev, deliveryTimeDays: e.target.value }))}
              placeholder="30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Lead Time (days)</label>
            <Input
              type="number"
              value={formData.leadTimeDays}
              onChange={(e) => setFormData(prev => ({ ...prev, leadTimeDays: e.target.value }))}
              placeholder="14"
            />
          </div>
        </div>

        {/* Certifications */}
        <div>
          <label className="block text-sm font-medium mb-2">Certifications</label>
          <div className="space-y-2">
            {certificationOptions.map(cert => (
              <label key={cert} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.certifications.includes(cert)}
                  onChange={() => handleCertificationChange(cert)}
                  className="w-4 h-4"
                />
                <span className="text-sm">{cert}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Payment Terms */}
        <div>
          <label className="block text-sm font-medium mb-2">Payment Terms</label>
          <select
            value={formData.paymentTerms}
            onChange={(e) => setFormData(prev => ({ ...prev, paymentTerms: e.target.value }))}
            className="w-full border border-input rounded px-3 py-2 text-sm"
          >
            <option value="">Select payment terms...</option>
            {paymentTermsOptions.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        {/* Warranty */}
        <div>
          <label className="block text-sm font-medium mb-2">Warranty Period</label>
          <select
            value={formData.warrantyPeriod}
            onChange={(e) => setFormData(prev => ({ ...prev, warrantyPeriod: e.target.value }))}
            className="w-full border border-input rounded px-3 py-2 text-sm"
          >
            <option value="">Select warranty...</option>
            <option value="3 months">3 Months</option>
            <option value="6 months">6 Months</option>
            <option value="1 year">1 Year</option>
            <option value="2 years">2 Years</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium mb-2">Special Offers / Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Any special terms or offers..."
            rows={4}
            className="w-full border border-input rounded px-3 py-2 text-sm"
          />
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'Submitting...' : 'Submit Quote'}
        </Button>
      </form>
    </Card>
  )
}
