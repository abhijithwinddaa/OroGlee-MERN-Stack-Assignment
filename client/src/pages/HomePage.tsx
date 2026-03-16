import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { fetchDentists } from "../api";
import { BookingModal } from "../components/BookingModal";
import { DentistCard } from "../components/DentistCard";
import { SectionHeading } from "../components/SectionHeading";
import type { Dentist } from "../types";

export function HomePage() {
  const [dentists, setDentists] = useState<Dentist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const deferredSearchValue = useDeferredValue(searchValue);
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedDentist, setSelectedDentist] = useState<Dentist | null>(null);

  useEffect(() => {
    async function loadDentists() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await fetchDentists();
        setDentists(response.data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load dentists.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadDentists();
  }, []);

  const locations = useMemo(
    () => ["All", ...new Set(dentists.map((dentist) => dentist.location))],
    [dentists],
  );

  const filteredDentists = useMemo(() => {
    const normalizedSearch = deferredSearchValue.trim().toLowerCase();

    return dentists.filter((dentist) => {
      const matchesLocation =
        selectedLocation === "All"
          ? true
          : dentist.location === selectedLocation;
      const matchesSearch = normalizedSearch
        ? [
            dentist.name,
            dentist.specialization,
            dentist.clinicName,
            dentist.location,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedSearch)
        : true;

      return matchesLocation && matchesSearch;
    });
  }, [dentists, deferredSearchValue, selectedLocation]);

  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setSearchValue(event.target.value);
    },
    [],
  );

  const handleLocationChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedLocation(event.target.value);
    },
    [],
  );

  const handleBookAppointment = useCallback((dentist: Dentist) => {
    setSelectedDentist(dentist);
  }, []);

  const handleCloseBookingModal = useCallback(() => {
    setSelectedDentist(null);
  }, []);

  return (
    <>
      <section className="rounded-[2rem] border border-white/60 bg-white/70 p-6 shadow-float backdrop-blur sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <SectionHeading
            eyebrow="Patient Experience"
            title="Find the right dentist and book your visit in minutes."
            description="Browse verified dentists, compare expertise, and reserve your appointment through a fast, mobile-friendly flow built for the OroGlee assignment brief."
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-ink p-5 text-white">
              <p className="text-sm text-white/70">Dentists</p>
              <p className="mt-3 text-3xl font-semibold">{dentists.length}</p>
            </div>
            <div className="rounded-[1.5rem] bg-coral p-5 text-white">
              <p className="text-sm text-white/75">Cities</p>
              <p className="mt-3 text-3xl font-semibold">
                {Math.max(locations.length - 1, 0)}
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-teal p-5 text-white">
              <p className="text-sm text-white/75">Booking Mode</p>
              <p className="mt-3 text-3xl font-semibold">Live</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-[2rem] border border-white/60 bg-white/70 p-5 shadow-float backdrop-blur sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>Search by doctor, clinic, expertise, or city</span>
            <input
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Try orthodontics, Hyderabad, or clinic name"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
            />
          </label>

          <label className="block space-y-2 text-sm font-medium text-ink">
            <span>Filter by location</span>
            <select
              value={selectedLocation}
              onChange={handleLocationChange}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-teal focus:bg-white"
            >
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {isLoading ? (
        <section className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-[460px] animate-pulse rounded-[2rem] border border-white/60 bg-white/70"
            />
          ))}
        </section>
      ) : null}

      {!isLoading && errorMessage ? (
        <section className="mt-8 rounded-[2rem] border border-red-200 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Unable to load dentists.</p>
          <p className="mt-2 text-sm">{errorMessage}</p>
        </section>
      ) : null}

      {!isLoading && !errorMessage ? (
        <section className="mt-8">
          {filteredDentists.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 p-10 text-center shadow-float">
              <h2 className="font-serif text-3xl font-semibold text-ink">
                No dentists found
              </h2>
              <p className="mt-3 text-slate-600">
                Adjust the search term or location filter to explore more
                available dentists.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredDentists.map((dentist) => (
                <DentistCard
                  key={dentist.id}
                  dentist={dentist}
                  onBookAppointment={handleBookAppointment}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {selectedDentist ? (
        <BookingModal
          dentist={selectedDentist}
          onClose={handleCloseBookingModal}
          onAppointmentBooked={() => undefined}
        />
      ) : null}
    </>
  );
}
