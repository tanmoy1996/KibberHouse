// Shared by the visitor form and /api/visitor so both enforce the same rules.

export const idTypes = ["Aadhaar", "Passport", "Driving licence", "Voter ID", "PAN card", "Other"] as const;
export const genders = ["Female", "Male", "Other", "Prefer not to say"] as const;

export const visitorFields = {
  fullName: { max: 100, required: true },
  phone: { max: 30, required: true },
  email: { max: 200, required: false },
  gender: { max: 20, required: false },
  dateOfBirth: { max: 10, required: false },
  nationality: { max: 60, required: true },
  address: { max: 500, required: true },
  idType: { max: 30, required: true },
  checkIn: { max: 10, required: true },
  checkOut: { max: 10, required: false },
  guests: { max: 2, required: true },
  bookingId: { max: 40, required: false },
  notes: { max: 1000, required: false },
} as const;

export type VisitorField = keyof typeof visitorFields;

export const maxDocuments = 4;
// Hosting platforms cap request bodies near 4.5 MB, so keep the whole upload under 4 MB.
export const maxTotalBytes = 4 * 1024 * 1024;
export const documentAccept = "image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf";
