import { memo } from "react";
import type { Appointment } from "../types";

type SortField = "patientName" | "appointmentDate" | "status";
type SortDirection = "asc" | "desc";

interface AppointmentTableProps {
  appointments: Appointment[];
  onStatusChange: (appointmentId: number, status: string) => void;
  isUpdatingStatus: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const statusStyles: Record<string, string> = {
  Booked: "bg-mint text-teal",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-rose-100 text-rose-700",
};

function AppointmentTableComponent({
  appointments,
  onStatusChange,
  isUpdatingStatus,
  sortField,
  sortDirection,
  onSort,
}: AppointmentTableProps) {
  const sortIndicator = (field: SortField) => {
    if (field !== sortField) {
      return "";
    }

    return sortDirection === "asc" ? " ↑" : " ↓";
  };

  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-float">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/80 text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">
                <button type="button" onClick={() => onSort("patientName")}>
                  Patient Name{sortIndicator("patientName")}
                </button>
              </th>
              <th className="px-5 py-4 font-semibold">Age</th>
              <th className="px-5 py-4 font-semibold">Gender</th>
              <th className="px-5 py-4 font-semibold">
                <button type="button" onClick={() => onSort("appointmentDate")}>
                  Appointment Date{sortIndicator("appointmentDate")}
                </button>
              </th>
              <th className="px-5 py-4 font-semibold">Dentist Name</th>
              <th className="px-5 py-4 font-semibold">Clinic Name</th>
              <th className="px-5 py-4 font-semibold">
                <button type="button" onClick={() => onSort("status")}>
                  Status{sortIndicator("status")}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-ink">
            {appointments.map((appointment) => (
              <tr key={appointment.id} className="hover:bg-slate-50/80">
                <td className="px-5 py-4 font-medium">
                  {appointment.patientName}
                </td>
                <td className="px-5 py-4">{appointment.age}</td>
                <td className="px-5 py-4">{appointment.gender}</td>
                <td className="px-5 py-4">
                  {formatDate(appointment.appointmentDate)}
                </td>
                <td className="px-5 py-4">{appointment.dentistName}</td>
                <td className="px-5 py-4">{appointment.clinicName}</td>
                <td className="px-5 py-4">
                  <div className="flex min-w-[160px] items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[appointment.status] ?? "bg-slate-100 text-slate-700"}`}
                    >
                      {appointment.status}
                    </span>
                    <select
                      value={appointment.status}
                      disabled={isUpdatingStatus}
                      onChange={(event) =>
                        onStatusChange(appointment.id, event.target.value)
                      }
                      className="rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 outline-none focus:border-teal"
                    >
                      <option value="Booked">Booked</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const AppointmentTable = memo(AppointmentTableComponent);
