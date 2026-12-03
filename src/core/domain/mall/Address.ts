export interface Address {
  id: string;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode: string | null;
  isDefault: boolean;
}