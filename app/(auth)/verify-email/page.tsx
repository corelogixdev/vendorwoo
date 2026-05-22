'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Loader2, CheckCircle2, AlertCircle, Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { AuthCard } from '@/components/auth'
import { useVerifyEmail } from '@/hooks/use-auth'

export default function VerifyEmailPage() {
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const userId = searchParams.get('userId')
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  
  const { mutate: verifyEmail } = useVerifyEmail()

  useEffect(() => {
    if (userId) {
      verifyEmail(userId, {
        onSuccess: () => setStatus('success'),
        onError: () => setStatus('error'),
      })
    } else {
      setStatus('error')
    }
  }, [userId, verifyEmail])

  return (
    <AuthCard>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        {status === 'loading' && (
          <>
            <div className="mb-6 flex justify-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-foreground mb-2">
              Verifying your email
            </h1>
            <p className="text-muted-foreground">
              Please wait while we verify your email address...
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mb-6 flex justify-center">
              <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-foreground mb-2">
              Email verified!
            </h1>
            <p className="text-muted-foreground mb-8">
              Your email has been successfully verified. You can now sign in to your account.
            </p>

            <Button asChild className="w-full">
              <Link href="/login">Sign in to your account</Link>
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mb-6 flex justify-center">
              <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-foreground mb-2">
              Verification failed
            </h1>
            <p className="text-muted-foreground mb-8">
              The verification link is invalid or has expired. Please request a new verification email.
            </p>

            <div className="space-y-3">
              <Button variant="outline" className="w-full">
                <Mail className="mr-2 h-4 w-4" />
                Resend verification email
              </Button>
              <Button asChild variant="ghost" className="w-full">
                <Link href="/login">Back to sign in</Link>
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </AuthCard>
  )
}
