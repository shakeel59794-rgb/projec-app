export type ServiceType = 'Standard Mow & Edge' | 'Gutter Cleaning (Single Story)' | 'Driveway Pressure Wash' | 'Other';

export type JobStatus = 'Pending' | 'En Route' | 'In Progress' | 'Completed' | 'Cancelled';

export interface Job {
  id: string;
  customerId: string;
  customerName: string;
  serviceType: ServiceType;
  description: string;
  detailedSpecification?: string;
  address: string;
  status: JobStatus;
  createdAt: string;
  scheduledFor: string;
  price: number;
  commission: number;
  providerId?: string;
  providerName?: string;
  beforePhotos: string[];
  afterPhotos: string[];
}

export interface Provider {
  id: string;
  businessName: string;
  ownerName: string;
  rating: number;
  jobsCompleted: number;
  verified: boolean;
  equipment: string[];
  bio: string;
  email: string;
  phone: string;
}

export interface ProviderApplication {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  description: string;
  documents: string[]; // data URIs
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}