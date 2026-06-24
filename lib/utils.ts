import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  })
}

export function getDaysUntilTrip(startDate: string) {
  const today = new Date()
  const start = new Date(startDate)
  const diff = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

export const ITEM_CATEGORIES = [
  'Clothing', 'Toiletries', 'Electronics', 'Documents', 'Medications',
  'Entertainment', 'Accessories', 'Sports & Outdoors', 'Baby & Kids', 'Food & Snacks', 'Other'
]

export const TRIP_TEMPLATES: Record<string, string[]> = {
  beach: ['Swimsuit', 'Sunscreen SPF 50', 'Beach towel', 'Flip flops', 'Sunglasses', 'Snorkel', 'Beach bag', 'After-sun lotion', 'Hat', 'Water bottle'],
  hiking: ['Hiking boots', 'Backpack', 'Water bottle', 'Trail map', 'First aid kit', 'Sunscreen', 'Insect repellent', 'Rain jacket', 'Energy bars', 'Headlamp'],
  city: ['Comfortable walking shoes', 'City map', 'Day bag', 'Camera', 'Portable charger', 'Umbrella', 'Light jacket', 'Travel wallet'],
  ski: ['Ski jacket', 'Ski pants', 'Thermal underwear', 'Gloves', 'Beanie', 'Goggles', 'Neck gaiter', 'Hand warmers', 'Ski socks'],
  business: ['Laptop', 'Business cards', 'Dress clothes', 'Dress shoes', 'Chargers', 'Travel adapter', 'Notebook', 'Portable battery'],
}
