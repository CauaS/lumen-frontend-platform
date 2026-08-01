import React from 'react'
import {
  BookOpen,
  Shield,
  Zap,
  Star,
  Crown,
  Heart,
  Lock,
  CheckCircle,
  ArrowRight,
  User,
  Home,
  Award,
} from 'lucide-react'

export const IconMap: Record<string, React.ElementType> = {
  BookOpen,
  Shield,
  Zap,
  Star,
  Crown,
  Heart,
  Lock,
  CheckCircle,
  ArrowRight,
  User,
  Home,
  Award,
}

export const RenderIcon = ({ name, className }: { name: string; className?: string }) => {
  const Icon = IconMap[name] || Star
  return <Icon className={className} />
}
