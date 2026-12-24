export interface AdmissionDocumentData {
  school: { name: string };
  student: {
    fullName: string;
    dateOfBirth: string;
    gender: string;
    previousSchool: string | null;
    homeAddress: string;
    admissionNumber: string | null;
    passportUrl: string | null;
  };
  guardian: {
    fullName: string;
    relationship: string;
    phone: string;
    email: string;
  };
  placement: { className: string; sessionName: string };
  fees: { items: { name: string; amount: number }[]; total: number | null };
  approvedAt: string;
}
