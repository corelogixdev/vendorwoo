'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, ArrowRight, ArrowLeft, Building2, Truck, Check } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthCard, PasswordInput, PasswordStrength } from '@/components/auth'
import { useRegister } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'

const step1Schema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['BUYER', 'SUPPLIER'], { required_error: 'Please select a role' }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

const step2Schema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  industry: z.string().min(2, 'Industry is required'),
  country: z.string().optional(),
})

type Step1Data = z.infer<typeof step1Schema>
type Step2Data = z.infer<typeof step2Schema>

const industries = [
  'Electronics & Technology',
  'Manufacturing',
  'Textiles & Apparel',
  'Automotive',
  'Pharmaceuticals',
  'Food & Beverage',
  'Construction Materials',
  'Industrial Equipment',
  'Consumer Goods',
  'Other',
]

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null)
  
  const { mutate: registerUser, isPending } = useRegister()

  const step1Form = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      role: undefined,
    },
  })

  const step2Form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      companyName: '',
      industry: '',
      country: '',
    },
  })

  const onStep1Submit = (data: Step1Data) => {
    setStep1Data(data)
    setStep(2)
  }

  const onStep2Submit = (data: Step2Data) => {
    if (!step1Data) return
    
    registerUser({
      email: step1Data.email,
      password: step1Data.password,
      role: step1Data.role,
    })
  }

  const goBack = () => {
    setStep(1)
  }

  const password = step1Form.watch('password')
  const selectedRole = step1Form.watch('role')

  return (
    <AuthCard className="max-w-lg">
      {/* Progress indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Step {step} of 2</span>
          <span className="text-sm text-muted-foreground">
            {step === 1 ? 'Account Details' : 'Company Information'}
          </span>
        </div>
        <div className="flex gap-2">
          <div className={cn(
            'h-1 flex-1 rounded-full transition-colors',
            step >= 1 ? 'bg-primary' : 'bg-muted'
          )} />
          <div className={cn(
            'h-1 flex-1 rounded-full transition-colors',
            step >= 2 ? 'bg-primary' : 'bg-muted'
          )} />
        </div>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {step === 1 ? 'Create your account' : 'Tell us about your company'}
        </h1>
        <p className="text-muted-foreground">
          {step === 1
            ? 'Start your journey with VendorWoo'
            : 'Help us personalize your experience'}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.form
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            onSubmit={step1Form.handleSubmit(onStep1Submit)}
            className="space-y-6"
          >
            {/* Role selection */}
            <div className="space-y-3">
              <Label>I am a...</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => step1Form.setValue('role', 'BUYER')}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all',
                    selectedRole === 'BUYER'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <Building2 className={cn(
                    'h-6 w-6',
                    selectedRole === 'BUYER' ? 'text-primary' : 'text-muted-foreground'
                  )} />
                  <span className={cn(
                    'font-medium',
                    selectedRole === 'BUYER' ? 'text-primary' : 'text-foreground'
                  )}>
                    Buyer
                  </span>
                  <span className="text-xs text-muted-foreground text-center">
                    Looking to source products
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => step1Form.setValue('role', 'SUPPLIER')}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all',
                    selectedRole === 'SUPPLIER'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <Truck className={cn(
                    'h-6 w-6',
                    selectedRole === 'SUPPLIER' ? 'text-primary' : 'text-muted-foreground'
                  )} />
                  <span className={cn(
                    'font-medium',
                    selectedRole === 'SUPPLIER' ? 'text-primary' : 'text-foreground'
                  )}>
                    Supplier
                  </span>
                  <span className="text-xs text-muted-foreground text-center">
                    Offering products & services
                  </span>
                </button>
              </div>
              {step1Form.formState.errors.role && (
                <p className="text-sm text-destructive">
                  {step1Form.formState.errors.role.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Work Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
                {...step1Form.register('email')}
                className={step1Form.formState.errors.email ? 'border-destructive' : ''}
              />
              {step1Form.formState.errors.email && (
                <p className="text-sm text-destructive">
                  {step1Form.formState.errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                placeholder="Create a strong password"
                autoComplete="new-password"
                {...step1Form.register('password')}
                error={!!step1Form.formState.errors.password}
              />
              {step1Form.formState.errors.password && (
                <p className="text-sm text-destructive">
                  {step1Form.formState.errors.password.message}
                </p>
              )}
              <PasswordStrength password={password} />
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <PasswordInput
                id="confirmPassword"
                placeholder="Confirm your password"
                autoComplete="new-password"
                {...step1Form.register('confirmPassword')}
                error={!!step1Form.formState.errors.confirmPassword}
              />
              {step1Form.formState.errors.confirmPassword && (
                <p className="text-sm text-destructive">
                  {step1Form.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full" size="lg">
              Continue
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.form>
        ) : (
          <motion.form
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            onSubmit={step2Form.handleSubmit(onStep2Submit)}
            className="space-y-6"
          >
            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                placeholder="Acme Corporation"
                {...step2Form.register('companyName')}
                className={step2Form.formState.errors.companyName ? 'border-destructive' : ''}
              />
              {step2Form.formState.errors.companyName && (
                <p className="text-sm text-destructive">
                  {step2Form.formState.errors.companyName.message}
                </p>
              )}
            </div>

            {/* Industry */}
            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <select
                id="industry"
                {...step2Form.register('industry')}
                className={cn(
                  'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  step2Form.formState.errors.industry && 'border-destructive'
                )}
              >
                <option value="">Select an industry</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
              {step2Form.formState.errors.industry && (
                <p className="text-sm text-destructive">
                  {step2Form.formState.errors.industry.message}
                </p>
              )}
            </div>

            {/* Country */}
            <div className="space-y-2">
              <Label htmlFor="country">Country (Optional)</Label>
              <Input
                id="country"
                placeholder="United States"
                {...step2Form.register('country')}
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={goBack}
                className="flex-1"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button type="submit" size="lg" className="flex-1" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Account
                    <Check className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Footer */}
      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="text-primary font-medium hover:underline">
          Sign in
        </Link>
      </p>

      {/* Terms */}
      <p className="mt-4 text-center text-xs text-muted-foreground">
        By creating an account, you agree to our{' '}
        <Link href="/terms" className="underline hover:text-foreground">
          Terms of Service
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </Link>
      </p>
    </AuthCard>
  )
}
