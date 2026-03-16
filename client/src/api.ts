import type {
  ApiItemResponse,
  ApiListResponse,
  Appointment,
  AppointmentFormValues,
  Dentist,
  PaginatedApiResponse,
} from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.message ?? "Something went wrong while reaching the server.",
    );
  }

  return payload as T;
}

export function fetchDentists() {
  return request<ApiListResponse<Dentist>>("/dentists");
}

export function fetchAppointments(page = 1, limit = 6, status = "All") {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status,
  });

  return request<PaginatedApiResponse<Appointment>>(
    `/appointments?${query.toString()}`,
  );
}

export function createAppointment(
  dentistId: number,
  formValues: AppointmentFormValues,
) {
  return request<ApiItemResponse<Appointment>>("/appointments", {
    method: "POST",
    body: JSON.stringify({
      dentistId,
      patientName: formValues.patientName,
      age: Number(formValues.age),
      gender: formValues.gender,
      appointmentDate: formValues.appointmentDate,
    }),
  });
}

export function updateAppointmentStatus(appointmentId: number, status: string) {
  return request<ApiItemResponse<Appointment>>(
    `/appointments/${appointmentId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}
