import { memo } from "react";
import type { Dentist } from "../types";

interface DentistCardProps {
  dentist: Dentist;
  onBookAppointment: (dentist: Dentist) => void;
}

function DentistCardComponent({
  dentist,
  onBookAppointment,
}: DentistCardProps) {
  return (
    <article className="group overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-float transition hover:-translate-y-1">
      <div className="relative h-64 overflow-hidden">
        <img
          src={dentist.photoUrl}
          alt={dentist.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent px-5 pb-5 pt-16 text-white">
          <p className="text-sm font-medium text-white/85">
            {dentist.specialization}
          </p>
          <h2 className="font-serif text-3xl font-semibold leading-none">
            {dentist.name}
          </h2>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-sand px-3 py-1 font-medium text-ink">
            {dentist.qualification}
          </span>
          <span className="rounded-full bg-mint px-3 py-1 font-medium text-teal">
            {dentist.experience}+ years exp
          </span>
        </div>

        <div className="space-y-3 text-sm text-slate-600">
          <p>
            <span className="font-semibold text-ink">Clinic:</span>{" "}
            {dentist.clinicName}
          </p>
          <p>
            <span className="font-semibold text-ink">Address:</span>{" "}
            {dentist.address}
          </p>
          <p>
            <span className="font-semibold text-ink">Location:</span>{" "}
            {dentist.location}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onBookAppointment(dentist)}
          className="inline-flex w-full items-center justify-center rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal"
        >
          Book Appointment
        </button>
      </div>
    </article>
  );
}

export const DentistCard = memo(DentistCardComponent);
