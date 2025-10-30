import { Briefcase, DollarSign, Home, Megaphone, Target, Users, UserCheck, FileText, CalendarDays, LineChart, Wallet, Settings, Sparkles, Rocket, Mail, Phone, CheckCircle, Clock, XCircle, ChevronRight, AlertTriangle, Book, Podcast, Wrench, MessageSquare } from "lucide-react";

// Map icon_name string to LucideIcon component
export const iconMap: { [key: string]: React.ElementType } = {
  Briefcase,
  DollarSign,
  Home,
  Megaphone,
  Target,
  Users,
  UserCheck,
  FileText,
  CalendarDays,
  LineChart,
  Wallet,
  Settings,
  Sparkles, // New for Creative Agent
  Rocket, // New for FounderOS Logo
  Mail, // For email campaigns
  Phone, // For AI calls
  CheckCircle, // For success status
  Clock, // For pending status
  XCircle, // For failed status
  ChevronRight, // For quick action buttons
  AlertTriangle, // For important priorities
  Book, // For articles/resources
  Podcast, // For podcasts
  Wrench, // For tools/templates
  MessageSquare, // For chat widget
};