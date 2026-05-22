'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import SupplierProfileForm from '@/components/supplier/SupplierProfileForm'

export default function SupplierProfilePage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/supplier/profile')
        if (response.ok) {
          const data = await response.json()
          setProfile(data)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground">Supplier Profile</h1>
          <p className="text-muted-foreground mt-2">
            Complete your profile to start receiving RFQ opportunities
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading profile...</p>
          </div>
        ) : (
          <SupplierProfileForm initialData={profile} />
        )}
      </div>
    </div>
  )
}
