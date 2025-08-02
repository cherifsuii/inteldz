
export enum CompanyStatus {
  Verified = 'Verified',
  Unverified = 'Unverified',
}

export interface Company {
  companyName: string;
  industry: string;
  source: string;
  city: string;
  status: CompanyStatus;
  address?: string;
  website?: string;
  websiteVerified?: boolean;
  email?: string;
  emailVerified?: boolean;
  phone?: string;
  phoneVerified?: boolean;
}
