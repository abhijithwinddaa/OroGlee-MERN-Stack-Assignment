import { lazy, Suspense } from "react";
import { NavLink, Route, Routes } from "react-router-dom";

const HomePage = lazy(() =>
  import("./pages/HomePage").then((module) => ({ default: module.HomePage })),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((module) => ({ default: module.AdminPage })),
);

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  [
    "rounded-full px-4 py-2 text-sm font-semibold transition",
    isActive
      ? "bg-ink text-white"
      : "text-slate-600 hover:bg-white hover:text-ink",
  ].join(" ");

export default function App() {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fffaf2_0%,#f4efe5_50%,#eef7f4_100%)] text-ink">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <header className="sticky top-4 z-40 rounded-full border border-white/60 bg-white/75 px-5 py-4 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-teal">
                OroGlee
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold text-ink">
                Dentist Appointment Platform
              </p>
            </div>

            <nav className="flex flex-wrap gap-2">
              <NavLink to="/" end className={navLinkClassName}>
                Dentist Listing
              </NavLink>
              <NavLink to="/admin" className={navLinkClassName}>
                Admin Panel
              </NavLink>
            </nav>
          </div>
        </header>

        <main className="mt-8">
          <Suspense
            fallback={
              <div className="rounded-[2rem] border border-white/60 bg-white/70 p-10 text-center shadow-float backdrop-blur">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
                  Loading
                </p>
                <p className="mt-3 font-serif text-3xl text-ink">
                  Preparing dashboard...
                </p>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
