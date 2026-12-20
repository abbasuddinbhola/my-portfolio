
export default function ProjectLoading() {
  return (
    <main className="min-h-screen bg-slate-50 py-16">
      <div className="mx-auto max-w-5xl animate-pulse px-5 lg:px-8">

        {/* Back Button */}
        <div className="mb-10 h-5 w-36 rounded bg-slate-200" />

        {/* Project Title */}
        <div className="mb-4 h-9 w-2/3 rounded bg-slate-200" />

        <div className="mb-10 h-5 w-full max-w-xl rounded bg-slate-200" />

        {/* Project Image */}
        <div className="mb-12 aspect-video w-full rounded-2xl bg-slate-200" />

        {/* Project Overview */}
        <div className="mb-5 h-7 w-48 rounded bg-slate-200" />

        <div className="mb-3 h-4 w-full rounded bg-slate-200" />
        <div className="mb-3 h-4 w-5/6 rounded bg-slate-200" />
        <div className="mb-10 h-4 w-2/3 rounded bg-slate-200" />

        {/* Feature Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-28 rounded-xl bg-slate-200" />
          <div className="h-28 rounded-xl bg-slate-200" />
        </div>

      </div>
    </main>
  );
}
