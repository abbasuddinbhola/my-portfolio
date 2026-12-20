/* eslint-disable react/no-unescaped-entities */

import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
          <SearchX size={40} />
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          Page Not Found
        </p>

        <h1 className="text-7xl font-bold tracking-tight text-slate-900">
          404
        </h1>

        <h2 className="mt-5 text-2xl font-bold text-slate-800">
          Oops! This Page Doesn't Exist.
        </h2>

        <p className="mt-3 leading-7 text-slate-500">
          The page you are looking for may have been moved,
          deleted, or the URL may be incorrect.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
        >
          <Home size={18} />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
