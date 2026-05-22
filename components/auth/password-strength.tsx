'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PasswordStrengthProps {
  password: string
}

interface Requirement {
  label: string
  met: boolean
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const requirements: Requirement[] = useMemo(() => {
    return [
      { label: 'At least 8 characters', met: password.length >= 8 },
      { label: 'Contains uppercase letter', met: /[A-Z]/.test(password) },
      { label: 'Contains lowercase letter', met: /[a-z]/.test(password) },
      { label: 'Contains a number', met: /[0-9]/.test(password) },
    ]
  }, [password])

  const strength = useMemo(() => {
    const metCount = requirements.filter((r) => r.met).length
    if (metCount === 0) return { level: 0, label: '', color: 'bg-muted' }
    if (metCount === 1) return { level: 1, label: 'Weak', color: 'bg-destructive' }
    if (metCount === 2) return { level: 2, label: 'Fair', color: 'bg-warning' }
    if (metCount === 3) return { level: 3, label: 'Good', color: 'bg-info' }
    return { level: 4, label: 'Strong', color: 'bg-success' }
  }, [requirements])

  if (!password) return null

  return (
    <div className="space-y-3">
      {/* Strength bar */}
      <div className="space-y-1">
        <div className="flex gap-1">
          {[1, 2, 3, 4].map((level) => (
            <motion.div
              key={level}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors',
                strength.level >= level ? strength.color : 'bg-muted'
              )}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.2, delay: level * 0.05 }}
            />
          ))}
        </div>
        {strength.label && (
          <p className={cn(
            'text-xs font-medium',
            strength.level <= 1 && 'text-destructive',
            strength.level === 2 && 'text-warning',
            strength.level === 3 && 'text-info',
            strength.level === 4 && 'text-success'
          )}>
            {strength.label}
          </p>
        )}
      </div>

      {/* Requirements checklist */}
      <ul className="space-y-1">
        {requirements.map((req, index) => (
          <motion.li
            key={req.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="flex items-center gap-2 text-xs"
          >
            {req.met ? (
              <Check className="h-3 w-3 text-success" />
            ) : (
              <X className="h-3 w-3 text-muted-foreground" />
            )}
            <span className={cn(
              req.met ? 'text-foreground' : 'text-muted-foreground'
            )}>
              {req.label}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
