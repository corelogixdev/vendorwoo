import { RFQForm } from '@/components/buyer/RFQForm'

export const metadata = {
  title: 'Create RFQ | VendorWoo',
  description: 'Create a new request for quote with AI-powered assistance',
}

export default function NewRFQPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <RFQForm />
      </div>
    </div>
  )
}
