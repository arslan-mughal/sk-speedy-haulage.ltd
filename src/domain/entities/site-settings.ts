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
  whatsappNumber?: string;

  addressLine1?: string;
  addressLocality?: string;
  addressPostcode?: string;

  hours: BusinessHours[];

  facebookUrl?: string;
  instagramUrl?: string;

  /**
   * Short letters/numbers prefix used to build quote references, e.g.
   * "SKSR" -> "SKSR-482913". Falls back to "REF" if left blank.
   */
  quoteReferencePrefix?: string;
}
