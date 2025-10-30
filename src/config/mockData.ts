import { Metric } from "@/types";
import { DollarSign, Home, Megaphone, Target } from "lucide-react";

export const mockMetrics: Metric[] = [
  { label: "MRR", value: "$12,450", change: 12, trend: "up", icon: DollarSign },
  { label: "Runway", value: "8.5 months", change: -0.5, trend: "down", icon: Home },
  { label: "Leads Today", value: 23, change: 45, trend: "up", icon: Target },
  { label: "Content Published", value: "5 this week", change: 2, trend: "up", icon: Megaphone },
];