import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchAppointments, updateAppointmentStatus } from "../api";
import { AppointmentTable } from "../components/AppointmentTable";
import { SectionHeading } from "../components/SectionHeading";
import type { PaginationMeta } from "../types";
import type { Appointment } from "../types";

type SortField = "patientName" | "appointmentDate" | "status";
type SortDirection = "asc" | "desc";

function isToday(dateValue: string) {
  const today = new Date();
  const target = new Date(dateValue);

  return today.toDateString() === target.toDateString();
}

export function AdminPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortField, setSortField] = useState<SortField>("appointmentDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 6,
    totalItems: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetchAppointments(
        currentPage,
        pagination.limit,
        selectedStatus,
      );
      setAppointments(response.data);
      setPagination(response.pagination);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to load appointments.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pagination.limit, selectedStatus]);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  const handleStatusChange = useCallback(
    async (appointmentId: number, status: string) => {
      setErrorMessage("");
      setIsUpdatingStatus(true);

      try {
        await updateAppointmentStatus(appointmentId, status);
        await loadAppointments();
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to update appointment status.",
        );
      } finally {
        setIsUpdatingStatus(false);
      }
    },
    [loadAppointments],
  );

  const handleSort = useCallback(
    (field: SortField) => {
      if (field === sortField) {
        setSortDirection((currentDirection) =>
          currentDirection === "asc" ? "desc" : "asc",
        );
        return;
      }

      setSortField(field);
      setSortDirection("asc");
    },
    [sortField],
  );

  const sortedAppointments = useMemo(() => {
    const sortedRows = [...appointments];
    const directionFactor = sortDirection === "asc" ? 1 : -1;

    sortedRows.sort((first, second) => {
      if (sortField === "patientName") {
        return (
          first.patientName.localeCompare(second.patientName) * directionFactor
        );
      }

      if (sortField === "status") {
        return first.status.localeCompare(second.status) * directionFactor;
      }

      const firstTime = new Date(first.appointmentDate).getTime();
      const secondTime = new Date(second.appointmentDate).getTime();
      return (firstTime - secondTime) * directionFactor;
    });

    return sortedRows;
  }, [appointments, sortDirection, sortField]);

  const dashboardStats = useMemo(() => {
    const todayCount = appointments.filter((appointment) =>
      isToday(appointment.appointmentDate),
    ).length;
    const clinics = new Set(
      appointments.map((appointment) => appointment.clinicName),
    ).size;

    return { todayCount, clinics };
  }, [appointments]);

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-white/60 bg-white/70 p-6 shadow-float backdrop-blur sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <SectionHeading
            eyebrow="Admin Panel"
            title="Track booked appointments across dentists and clinics."
            description="This dashboard pulls live appointment records from the backend and shows the core details requested in the assignment: patient profile, date, dentist, clinic, and booking status."
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-ink p-5 text-white">
              <p className="text-sm text-white/70">Total Appointments</p>
              <p className="mt-3 text-3xl font-semibold">
                {pagination.totalItems}
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-coral p-5 text-white">
              <p className="text-sm text-white/75">Today</p>
              <p className="mt-3 text-3xl font-semibold">
                {dashboardStats.todayCount}
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-teal p-5 text-white">
              <p className="text-sm text-white/75">Clinics</p>
              <p className="mt-3 text-3xl font-semibold">
                {dashboardStats.clinics}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/60 bg-white/70 p-5 shadow-float backdrop-blur sm:p-6">
        <div className="grid gap-4 sm:grid-cols-[220px_auto] sm:items-end">
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>Filter by status</span>
            <select
              value={selectedStatus}
              onChange={(event) => {
                setSelectedStatus(event.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
            >
              <option value="All">All</option>
              <option value="Booked">Booked</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>
          <p className="text-sm text-slate-600">
            Showing page {pagination.page} of {pagination.totalPages} with{" "}
            {appointments.length} rows.
          </p>
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-[2rem] border border-white/60 bg-white/70 p-10 shadow-float">
          <div className="h-72 animate-pulse rounded-[1.5rem] bg-slate-100" />
        </div>
      ) : null}

      {!isLoading && errorMessage ? (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Unable to load appointments.</p>
          <p className="mt-2 text-sm">{errorMessage}</p>
        </div>
      ) : null}

      {!isLoading && !errorMessage ? (
        appointments.length > 0 ? (
          <AppointmentTable
            appointments={sortedAppointments}
            onStatusChange={handleStatusChange}
            isUpdatingStatus={isUpdatingStatus}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        ) : (
          <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-10 text-center shadow-float">
            <h2 className="font-serif text-3xl font-semibold text-ink">
              No appointments yet
            </h2>
            <p className="mt-3 text-slate-600">
              Book a dentist visit from the listing page and it will appear here
              immediately.
            </p>
          </div>
        )
      ) : null}

      {!isLoading && !errorMessage && pagination.totalPages > 1 ? (
        <section className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
            disabled={!pagination.hasPreviousPage}
            className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-600">
            Page {pagination.page} / {pagination.totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentPage((page) =>
                Math.min(page + 1, pagination.totalPages),
              )
            }
            disabled={!pagination.hasNextPage}
            className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </section>
      ) : null}
    </div>
  );
}
