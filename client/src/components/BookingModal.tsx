import { useEffect, useState } from "react";
import { createAppointment } from "../api";
import type { AppointmentFormValues, Dentist } from "../types";

interface BookingModalProps {
  dentist: Dentist;
  onClose: () => void;
  onAppointmentBooked: () => void;
}

interface BookingReceipt {
  appointmentDate: string;
  confirmedAt: string;
}

const initialFormValues: AppointmentFormValues = {
  patientName: "",
  age: "",
  gender: "Male",
  appointmentDate: "",
};

function getTodayDate() {
  return new Date().toISOString().split("T")[0];
}

function formatDisplayDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDisplayDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BookingModal({
  dentist,
  onClose,
  onAppointmentBooked,
}: BookingModalProps) {
  const [formValues, setFormValues] =
    useState<AppointmentFormValues>(initialFormValues);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [bookingReceipt, setBookingReceipt] = useState<BookingReceipt | null>(
    null,
  );
  const isBooked = Boolean(successMessage && bookingReceipt);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    setFormValues((currentValues) => ({ ...currentValues, [name]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");
    setBookingReceipt(null);

    const selectedAppointmentDate = formValues.appointmentDate;

    try {
      const response = await createAppointment(dentist.id, formValues);
      setSuccessMessage(response.message);
      setBookingReceipt({
        appointmentDate: selectedAppointmentDate,
        confirmedAt: new Date().toISOString(),
      });
      setFormValues(initialFormValues);
      onAppointmentBooked();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to book appointment.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 px-4 py-8 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-[2rem] bg-white shadow-float">
        <div className="grid gap-0 md:grid-cols-[0.95fr_1.05fr]">
          <div className="bg-[linear-gradient(160deg,#18222d_0%,#11786d_100%)] p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/75">
              Appointment Desk
            </p>
            <h2 className="mt-3 font-serif text-4xl font-semibold">
              {dentist.name}
            </h2>
            <p className="mt-4 text-sm leading-7 text-white/80">
              {dentist.qualification}
            </p>
            <div className="mt-8 space-y-3 text-sm text-white/85">
              <p>
                <span className="font-semibold text-white">Clinic:</span>{" "}
                {dentist.clinicName}
              </p>
              <p>
                <span className="font-semibold text-white">Address:</span>{" "}
                {dentist.address}
              </p>
              <p>
                <span className="font-semibold text-white">Experience:</span>{" "}
                {dentist.experience} years
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {!isBooked ? (
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-coral">
                    Patient Details
                  </p>
                  <h3 className="mt-2 font-serif text-3xl font-semibold text-ink">
                    Book Visit
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-slate-200 px-3 py-1 text-sm font-medium text-slate-500 transition hover:border-slate-300 hover:text-ink"
                >
                  Close
                </button>
              </div>
            ) : null}

            {isBooked && bookingReceipt ? (
              <div className="mt-2 flex min-h-[430px] flex-col items-center justify-center rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 text-center sm:p-8">
                <span className="inline-flex h-24 w-24 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-200">
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-12 w-12"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.312a1 1 0 0 1-1.42.003L3.29 9.257a1 1 0 1 1 1.42-1.408l4.04 4.079 6.544-6.6a1 1 0 0 1 1.41-.038Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>

                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
                  Success
                </p>
                <h4 className="mt-2 font-serif text-4xl font-semibold text-emerald-900">
                  Appointment Confirmed
                </h4>
                <p className="mt-3 text-sm font-medium text-emerald-700">
                  {successMessage}
                </p>

                <div className="mt-5 space-y-1 text-sm text-emerald-800">
                  <p>
                    Appointment Date:{" "}
                    {formatDisplayDate(bookingReceipt.appointmentDate)}
                  </p>
                  <p>
                    Confirmed At:{" "}
                    {formatDisplayDateTime(bookingReceipt.confirmedAt)}
                  </p>
                </div>

                <p className="mt-4 text-xs text-emerald-700/90">
                  Action: Please close this window to continue browsing
                  dentists.
                </p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Close
                </button>
              </div>
            ) : (
              <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                <label className="block space-y-2 text-sm font-medium text-ink">
                  <span>Patient Name</span>
                  <input
                    required
                    name="patientName"
                    value={formValues.patientName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-2 text-sm font-medium text-ink">
                    <span>Age</span>
                    <input
                      required
                      min="1"
                      max="120"
                      type="number"
                      name="age"
                      value={formValues.age}
                      onChange={handleChange}
                      placeholder="Enter age"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
                    />
                  </label>

                  <label className="block space-y-2 text-sm font-medium text-ink">
                    <span>Gender</span>
                    <select
                      required
                      name="gender"
                      value={formValues.gender}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-2 text-sm font-medium text-ink">
                  <span>Appointment Date</span>
                  <input
                    required
                    min={getTodayDate()}
                    type="date"
                    name="appointmentDate"
                    value={formValues.appointmentDate}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
                  />
                </label>

                {errorMessage ? (
                  <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorMessage}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center rounded-full bg-coral px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#e16346] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? "Booking..." : "Confirm Appointment"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
