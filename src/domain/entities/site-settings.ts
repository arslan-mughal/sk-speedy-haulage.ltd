export interface BusinessHours {
  days: string;
  time: string;
}

export interface SiteSettings {
  name: string;
  fullName: string;
  tagline: string;
  description: string;

  phone: string;
  email: string;

  addressLine1: string;
  addressLocality: string;
  addressPostcode: string;

  hours: BusinessHours[];

  facebookUrl?: string;
  instagramUrl?: string;
}
