'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

interface SupplierProfileFormProps {
  initialData?: any
}

export default function SupplierProfileForm({ initialData }: SupplierProfileFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    companyName: initialData?.companyName || '',
    country: initialData?.country || '',
    industry: initialData?.industry || '',
    businessLicenseNumber: initialData?.businessLicenseNumber || '',
    yearsInBusiness: initialData?.yearsInBusiness || '',
    annualTurnover: initialData?.annualTurnover || '',
    certifications: initialData?.certifications || [],
    paymentMethods: initialData?.paymentMethods || [],
    leadTimeCapabilities: initialData?.leadTimeCapabilities || {},
    moqDetails: initialData?.moqDetails || {}
  })

  const certificationOptions = [
    'ISO 9001',
    'ISO 13485',
    'CE Mark',
    'RoHS',
    'FDA',
    'REACH'
  ]

  const paymentMethodOptions = [
    '30% deposit, 70% before shipment',
    '50/50 split payment',
    'T/T 100% before shipment',
    'L/C (Letter of Credit)'
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/supplier/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to save profile')
      }

      router.push('/supplier/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCertificationChange = (cert: string) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.includes(cert)
        ? prev.certifications.filter(c => c !== cert)
        : [...prev.certifications, cert]
    }))
  }

  const handlePaymentMethodChange = (method: string) => {
    setFormData(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.includes(method)
        ? prev.paymentMethods.filter(m => m !== method)
        : [...prev.paymentMethods, method]
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <Card className="border-red-500 bg-red-50 p-4">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Company Information */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">Company Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Company Name *</label>
            <Input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
              placeholder="Your company name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Country *</label>
              <Input
                type="text"
                required
                value={formData.country}
                onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                placeholder="e.g., China"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Industry *</label>
              <Input
                type="text"
                required
                value={formData.industry}
                onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                placeholder="e.g., Electronics"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Business License #</label>
              <Input
                type="text"
                value={formData.businessLicenseNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, businessLicenseNumber: e.target.value }))}
                placeholder="License number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Years in Business</label>
              <Input
                type="number"
                value={formData.yearsInBusiness}
                onChange={(e) => setFormData(prev => ({ ...prev, yearsInBusiness: e.target.value }))}
                placeholder="e.g., 10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Annual Turnover (USD)</label>
            <Input
              type="number"
              value={formData.annualTurnover}
              onChange={(e) => setFormData(prev => ({ ...prev, annualTurnover: e.target.value }))}
              placeholder="e.g., 1000000"
            />
          </div>
        </div>
      </Card>

      {/* Certifications */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">Certifications</h2>
        <div className="grid grid-cols-2 gap-4">
          {certificationOptions.map(cert => (
            <label key={cert} className="flex items-center gap-3">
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
      </Card>

      {/* Payment Methods */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-6">Payment Methods Accepted</h2>
        <div className="space-y-3">
          {paymentMethodOptions.map(method => (
            <label key={method} className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.paymentMethods.includes(method)}
                onChange={() => handlePaymentMethodChange(method)}
                className="w-4 h-4"
              />
              <span className="text-sm">{method}</span>
            </label>
          ))}
        </div>
      </Card>

      {/* Form Actions */}
      <div className="flex gap-4 justify-end">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>
    </form>
  )
}
