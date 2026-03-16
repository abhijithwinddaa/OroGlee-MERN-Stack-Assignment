export interface Dentist {
  id: number;
  name: string;
  qualification: string;
  experience: number;
  clinicName: string;
  address: string;
  location: string;
  photoUrl: string;
  specialization: string;
}

export interface Appointment {
  id: number;
  patientName: string;
  age: number;
  gender: string;
  appointmentDate: string;
  dentistName: string;
  clinicName: string;
  status: string;
}

export interface AppointmentFormValues {
  patientName: string;
  age: string;
  gender: string;
  appointmentDate: string;
}

export interface ApiListResponse<T> {
  data: T[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedApiResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiItemResponse<T> {
  message: string;
  data: T;
}
