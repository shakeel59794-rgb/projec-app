import { Job, Provider, ProviderApplication } from '@/types';

export const MOCK_JOBS: Job[] = [
  {
    id: 'job-1',
    customerId: 'cust-1',
    customerName: 'James Wilson',
    serviceType: 'Standard Mow & Edge',
    description: 'Backyard is slightly overgrown. Needs edging along the flower beds.',
    address: '123 Meadow Lane, Springfield',
    status: 'Pending',
    createdAt: new Date().toISOString(),
    scheduledFor: '2023-11-20T10:00:00Z',
    price: 45,
    commission: 9,
    beforePhotos: ['https://picsum.photos/seed/job1/400/300'],
    afterPhotos: []
  },
  {
    id: 'job-2',
    customerId: 'cust-2',
    customerName: 'Sarah Miller',
    serviceType: 'Driveway Pressure Wash',
    description: 'Double car driveway has oil stains and moss growth.',
    address: '456 Oak Street, Riverside',
    status: 'In Progress',
    providerId: 'prov-1',
    providerName: 'GreenThumb Pro',
    createdAt: new Date().toISOString(),
    scheduledFor: '2023-11-18T09:00:00Z',
    price: 120,
    commission: 24,
    beforePhotos: ['https://picsum.photos/seed/job2/400/300'],
    afterPhotos: []
  },
  {
    id: 'job-3',
    customerId: 'cust-3',
    customerName: 'Robert Brown',
    serviceType: 'Gutter Cleaning (Single Story)',
    description: 'Heavy leaf buildup after the storm. Accessible from one side.',
    address: '789 Pine Avenue, Oakville',
    status: 'Completed',
    providerId: 'prov-1',
    providerName: 'GreenThumb Pro',
    createdAt: new Date().toISOString(),
    scheduledFor: '2023-11-15T14:00:00Z',
    price: 85,
    commission: 17,
    beforePhotos: ['https://picsum.photos/seed/job3-b/400/300'],
    afterPhotos: ['https://picsum.photos/seed/job3-a/400/300']
  }
];

export const MOCK_PROVIDERS: Provider[] = [
  {
    id: 'prov-1',
    businessName: 'GreenThumb Pro',
    ownerName: 'Alice Green',
    rating: 4.8,
    jobsCompleted: 156,
    verified: true,
    equipment: ['Commercial Zero-Turn Mower', 'Industrial Pressure Washer', 'Telescopic Gutter Cleaner'],
    bio: 'Family owned lawn care specialist with 10 years experience.',
    email: 'alice@greenthumb.com',
    phone: '555-0123'
  }
];

export const MOCK_APPLICATIONS: ProviderApplication[] = [
  {
    id: 'app-1',
    businessName: 'Lawn Masters LLC',
    ownerName: 'Mark Stevens',
    email: 'mark@lawnmasters.com',
    description: 'Small team of 3 focused on high-quality residential lawn maintenance and junk removal.',
    documents: ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=='],
    status: 'Pending',
    createdAt: new Date().toISOString()
  }
];