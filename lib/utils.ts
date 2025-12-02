import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// Merge tailwind classes and resolve conflicts (e.g. padding overrides)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
