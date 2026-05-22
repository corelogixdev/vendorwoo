import { redirect } from 'next/navigation'
import { BuyerDashboard } from '@/components/buyer/BuyerDashboard'

export const metadata = {
  title: 'Buyer Dashboard | VendorWoo',
  description: 'Manage your RFQs and track supplier responses',
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <BuyerDashboard />
    </div>
  )
}
