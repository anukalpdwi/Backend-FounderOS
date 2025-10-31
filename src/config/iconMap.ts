import { Briefcase, DollarSign, Home, Megaphone, Target, Users, UserCheck, FileText, CalendarDays, LineChart, Wallet, Settings, Sparkles, Rocket, Mail, Phone, CheckCircle, Clock, XCircle, ChevronRight, AlertTriangle, Book, Podcast, Wrench, MessageSquare, Building, Globe, SlidersHorizontal, UserCog, Linkedin, Download, ExternalLink, CircleDot, SquareArrowOutUpRight, ArrowLeft } from "lucide-react";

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
  Building, // For company size
  Globe, // For worldwide location
  SlidersHorizontal, // For advanced options
  UserCog, // For decision maker title
  Linkedin, // For LinkedIn links
  Download, // For download actions
  ExternalLink, // For external links
  CircleDot, // For radio buttons
  SquareArrowOutUpRight, // For CRM integration
  ArrowLeft, // For back button
};