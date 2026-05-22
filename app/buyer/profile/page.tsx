import { redirect } from 'next/navigation'
import { BuyerProfileForm } from '@/components/buyer/BuyerProfileForm'

export const metadata = {
  title: 'Complete Your Profile | VendorWoo',
  description: 'Set up your buyer profile to start creating RFQs',
}

export default function BuyerProfilePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Complete Your Profile
            </h1>
            <p className="text-xl text-gray-600">
              Help us understand your sourcing needs to provide better matches
            </p>
          </div>

          {/* Profile Form */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <BuyerProfileForm />
          </div>

          {/* Progress Indicator */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              This information helps us connect you with the right suppliers
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
