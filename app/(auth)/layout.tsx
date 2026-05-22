'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Building2, Shield, Zap, BarChart3 } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
}

const features = [
  {
    icon: Building2,
    title: 'Trusted Suppliers',
    description: 'Connect with verified suppliers worldwide',
  },
  {
    icon: Shield,
    title: 'Secure Transactions',
    description: 'Enterprise-grade security for all your data',
  },
  {
    icon: Zap,
    title: 'AI-Powered Matching',
    description: 'Smart supplier recommendations for your needs',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Track and optimize your procurement',
  },
]

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xl">V</span>
            </div>
            <span className="text-2xl font-bold text-foreground">VendorWoo</span>
          </Link>

          {children}
        </div>
      </div>

      {/* Right side - Branding */}
      <div className="hidden lg:flex lg:flex-1 bg-primary relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl xl:text-4xl font-bold text-primary-foreground mb-4 text-balance">
              Streamline Your B2B Procurement
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-12 max-w-md leading-relaxed">
              Connect with trusted suppliers, manage RFQs efficiently, and make data-driven sourcing decisions.
            </p>

            {/* Features */}
            <div className="grid gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary-foreground/10 flex items-center justify-center">
                    <feature.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-primary-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-primary-foreground/70">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Testimonial/Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            className="mt-16 pt-8 border-t border-primary-foreground/20"
          >
            <div className="flex gap-12">
              <div>
                <p className="text-3xl font-bold text-primary-foreground">500+</p>
                <p className="text-sm text-primary-foreground/70">Active Suppliers</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary-foreground">10k+</p>
                <p className="text-sm text-primary-foreground/70">RFQs Processed</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-primary-foreground">98%</p>
                <p className="text-sm text-primary-foreground/70">Satisfaction</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
