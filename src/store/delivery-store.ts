'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface DeliveryLocation {
  region: string;
  city: string;
  area: string;
  zipCode?: string;
}

export interface ShippingOption {
  id: 'standard' | 'express';
  name: string;
  estimatedDays: string;
  estimatedDateText: string;
  fee: number;
  codAvailable: boolean;
}

export const POPULAR_LOCATIONS: {
  region: string;
  cities: { city: string; areas: string[] }[];
}[] = [
  {
    region: 'Dhaka',
    cities: [
      {
        city: 'Dhaka - North',
        areas: [
          'Mirpur (Section 10, 11, 12)',
          'Uttara (Sector 1-14)',
          'Gulshan 1 & 2',
          'Banani',
          'Mohakhali & DOHS',
          'Badda & Rampura',
        ],
      },
      {
        city: 'Dhaka - South',
        areas: [
          'Dhanmondi & Sobhanbagh',
          'Mohammadpur & Lalmatia',
          'Motijheel & Dilkusha',
          'Old Dhaka (Lalbagh, Sadarghat)',
          'Khilgaon & Malibagh',
        ],
      },
      {
        city: 'Gazipur',
        areas: ['Tongi', 'Gazipur Sadar', 'Chowrasta', 'Konabari'],
      },
      {
        city: 'Narayanganj',
        areas: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj'],
      },
    ],
  },
  {
    region: 'Chittagong',
    cities: [
      {
        city: 'Chittagong City',
        areas: [
          'GEC Circle & Nasirabad',
          'Agrabad Commercial Area',
          'Halishahar',
          'Panchlaish & Khulshi',
          'Chawkbazar',
        ],
      },
      {
        city: "Cox's Bazar",
        areas: ['Kolatoli Beach Area', 'Cox Bazar Sadar', 'Ramu'],
      },
    ],
  },
  {
    region: 'Sylhet',
    cities: [
      {
        city: 'Sylhet City',
        areas: ['Zindabazar', 'Amberkhana', 'Shibganj', 'Upashahar'],
      },
    ],
  },
  {
    region: 'Rajshahi',
    cities: [
      {
        city: 'Rajshahi City',
        areas: ['Saheb Bazar', 'Motihar', 'Boalia', 'Kazla'],
      },
    ],
  },
  {
    region: 'Khulna',
    cities: [
      {
        city: 'Khulna City',
        areas: ['Dakbangla', 'Sonadanga', 'Boyra', 'Khalishpur'],
      },
    ],
  },
  {
    region: 'International / USA',
    cities: [
      {
        city: 'California',
        areas: ['San Jose - 95112', 'San Francisco - 94103', 'Los Angeles - 90001'],
      },
      {
        city: 'New York',
        areas: ['Manhattan - 10001', 'Brooklyn - 11201', 'Queens - 11101'],
      },
      {
        city: 'Texas',
        areas: ['Austin - 78701', 'Houston - 77001', 'Dallas - 75201'],
      },
    ],
  },
];

interface DeliveryStoreState {
  currentLocation: DeliveryLocation;
  selectedShippingMethod: 'standard' | 'express';

  // Actions
  setLocation: (location: DeliveryLocation) => void;
  setShippingMethod: (method: 'standard' | 'express') => void;
  getShippingOptions: (productPrice?: number) => ShippingOption[];
}

// Compute dynamic delivery estimates (e.g., 2-4 days ahead)
const getFormattedFutureDate = (daysToAdd: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysToAdd);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export const useDeliveryStore = create<DeliveryStoreState>()(
  persist(
    (set, get) => ({
      currentLocation: {
        region: 'Dhaka',
        city: 'Dhaka - North',
        area: 'Mirpur (Section 10, 11, 12)',
        zipCode: '1216',
      },
      selectedShippingMethod: 'standard',

      setLocation: (location) => {
        set({ currentLocation: location });
      },

      setShippingMethod: (method) => {
        set({ selectedShippingMethod: method });
      },

      getShippingOptions: (productPrice = 100) => {
        const { currentLocation } = get();
        const isDhakaMetro =
          currentLocation.region === 'Dhaka' &&
          (currentLocation.city.includes('North') || currentLocation.city.includes('South'));

        const standardFree = productPrice >= 250;
        const standardFee = standardFree ? 0 : isDhakaMetro ? 3.5 : 5.5;

        const options: ShippingOption[] = [
          {
            id: 'standard',
            name: 'Standard Home Delivery',
            estimatedDays: isDhakaMetro ? '2 - 3 Days' : '3 - 5 Days',
            estimatedDateText: `${getFormattedFutureDate(
              isDhakaMetro ? 2 : 3
            )} - ${getFormattedFutureDate(isDhakaMetro ? 3 : 5)}`,
            fee: standardFee,
            codAvailable: true,
          },
        ];

        // Express shipping is available for major city hubs
        if (isDhakaMetro || currentLocation.city.includes('City')) {
          options.push({
            id: 'express',
            name: 'Express Next-Day Delivery',
            estimatedDays: '1 Day (Express)',
            estimatedDateText: `Guaranteed by Tomorrow, ${getFormattedFutureDate(1)}`,
            fee: isDhakaMetro ? 7.0 : 9.5,
            codAvailable: true,
          });
        }

        return options;
      },
    }),
    {
      name: 'zshop_delivery_location_storage',
      storage: createJSONStorage(() => ({
        getItem: (name: string) => {
          if (typeof window === 'undefined') return null;
          return localStorage.getItem(name);
        },
        setItem: (name: string, value: string) => {
          if (typeof window !== 'undefined') {
            localStorage.setItem(name, value);
          }
        },
        removeItem: (name: string) => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(name);
          }
        },
      })),
    }
  )
);
