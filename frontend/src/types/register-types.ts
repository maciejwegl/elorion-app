export type PersonalInfo = {
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  nationalIdType: "PESEL" | "OTHER";
  nationalIdNumber: string;
  documentType: "ID_CARD" | "PASSPORT";
  documentNumber: string;
  documentIssueDate: string;
  documentValidUntil: string;
};

export type ContactInfo = {
  street: string;
  buildingNumber: string;
  apartmentNumber?: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  marketingConsent?: boolean;
};

export type RegistrationDraft = {
  personalInfo: PersonalInfo;
  contactInfo: ContactInfo;
};
