import { describe, it, expect } from 'vitest';
import {
  resolveVehicleColorVariants,
  resolveVehicleImageForColor,
  resolveCompleteVehicleGallery,
} from '../src/lib/vehicleMedia';
import { Vehicle } from '../src/types';

describe('Vehicle Color Variants & Multi-Photo Gallery Resolution', () => {
  const sampleVehicle: Vehicle = {
    id: 'v-custom-1',
    name: 'Maruti Suzuki Swift ZXi',
    type: 'car',
    subType: 'Hatchback',
    brand: 'Maruti Suzuki',
    model: 'Swift ZXi',
    year: 2024,
    transmission: 'Manual',
    fuel: 'Petrol',
    seats: 5,
    pricePerDay: 1800,
    pricePerWeek: 11000,
    deposit: 3000,
    kmLimit: 250,
    excessKmRate: 8,
    status: 'Available',
    specs: { engineCc: 1197, mileageKmpl: 22 },
    features: ['AC'],
    primaryImage: '/uploads/vehicles/swift-main.jpg',
    gallery: [
      '/uploads/vehicles/swift-main.jpg',
      '/uploads/vehicles/swift-interior.jpg',
      '/uploads/vehicles/swift-rear.jpg',
    ],
    colors: [
      {
        name: 'Crimson Red',
        hex: '#DC2626',
        image: '/uploads/vehicles/swift-red-1.jpg',
        images: [
          '/uploads/vehicles/swift-red-1.jpg',
          '/uploads/vehicles/swift-red-2.jpg',
        ],
      },
      {
        name: 'Electric Blue',
        hex: '#2563EB',
        image: '/uploads/vehicles/swift-blue-1.jpg',
        images: ['/uploads/vehicles/swift-blue-1.jpg'],
      },
    ],
  };

  it('preserves admin-added colors and all per-color photos', () => {
    const variants = resolveVehicleColorVariants(sampleVehicle);
    expect(variants).toHaveLength(2);
    expect(variants[0].name).toBe('Crimson Red');
    expect(variants[0].images).toEqual([
      '/uploads/vehicles/swift-red-1.jpg',
      '/uploads/vehicles/swift-red-2.jpg',
    ]);
    expect(variants[1].name).toBe('Electric Blue');
    expect(variants[1].image).toBe('/uploads/vehicles/swift-blue-1.jpg');
  });

  it('returns the exact photo for the selected color', () => {
    expect(resolveVehicleImageForColor(sampleVehicle, 'Crimson Red')).toBe(
      '/uploads/vehicles/swift-red-1.jpg'
    );
    expect(resolveVehicleImageForColor(sampleVehicle, 'Electric Blue')).toBe(
      '/uploads/vehicles/swift-blue-1.jpg'
    );
  });

  it('includes every color photo and every uploaded gallery photo in the complete gallery', () => {
    const gallery = resolveCompleteVehicleGallery(sampleVehicle);
    const urls = gallery.map((item) => item.url);

    expect(urls).toContain('/uploads/vehicles/swift-main.jpg');
    expect(urls).toContain('/uploads/vehicles/swift-red-1.jpg');
    expect(urls).toContain('/uploads/vehicles/swift-red-2.jpg');
    expect(urls).toContain('/uploads/vehicles/swift-blue-1.jpg');
    expect(urls).toContain('/uploads/vehicles/swift-interior.jpg');
    expect(urls).toContain('/uploads/vehicles/swift-rear.jpg');
  });
});
