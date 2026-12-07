import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Lock, ShieldCheck, Wallet, CalendarClock, BadgeCheck, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { JobCard, JOB_SELECT, CardSkeletons, type JobRow } from "@/components/app/JobCard";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/lib/format";
import { t } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Find My Work – Flexible part-time jobs for students" },
    { name: "description", content: "Evening, weekend and one-day jobs in Mangaluru and Tumakuru. Earn while you learn." },
    { property: "og:title", content: "Find My Work" },
    { property: "og:description", content: "Flexible part-time jobs for students in Mangaluru and Tumakuru." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Home,
});

const chips = [
  { label: "Evening", search: { shift: "evening" } },
  { label: "Weekend", search: { shift: "weekend" } },
  { label: "One-day", search: { shift: "one-day" } },
  { label: "Women-friendly", search: { wf: true } },
];

function Home() {
  const navigate = useNavigate();
  const [city, setCity] = useState("Mangaluru");
  const [category, setCategory] = useState("");
  const cats = useQuery({ queryKey: ["categories"], queryFn: async () => (await supabase.from("categories").select("name").eq("active", true)).data ?? [] });
  const jobs = useQuery({
    queryKey: ["home-jobs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("jobs").select(JOB_SELECT).eq("status", "open").order("job_date").limit(20);
      if (error) throw error;
      return data as unknown as JobRow[];
    },
  });
  const wf = (jobs.data ?? []).filter((j) => j.women_friendly).slice(0, 3);
  const featured = (jobs.data ?? []).filter((j) => !j.women_friendly).slice(0, 3);

  return (
    <div>
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 md:py-16">
          <h1 className="max-w-xl text-3xl font-extrabold leading-tight md:text-5xl">{t("tagline")}</h1>
          <p className="mt-3 max-w-lg opacity-85">Evening, weekend and one-day jobs that fit your college timetable, in Mangaluru and Tumakuru.</p>
          <form className="mt-6 grid max-w-2xl gap-3 rounded-2xl bg-card p-4 text-foreground shadow-lg md:grid-cols-[1fr_1fr_auto]"
            onSubmit={(e) => { e.preventDefault(); void navigate({ to: "/jobs", search: { city, ...(category ? { category } : {}) } }); }}>
            <label className="text-sm font-medium">City
              <div className="mt-1 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                {CITIES.map((c) => (
                  <button type="button" key={c} onClick={() => setCity(c)} className={`rounded-lg py-2 text-sm ${city === c ? "bg-primary text-primary-foreground" : ""}`}>{c}</button>
                ))}
              </div>
            </label>
            <label className="text-sm font-medium">Category
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 h-11 w-full rounded-xl border bg-card px-3">
                <option value="">All categories</option>
                {(cats.data ?? []).map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
            </label>
            <Button type="submit" size="lg" className="h-12 self-end bg-accent text-base text-accent-foreground hover:bg-accent/90"><Search className="h-5 w-5" />{t("findJobs")}</Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <Link key={c.label} to="/jobs" search={{ city, ...c.search }} className="rounded-full border border-primary-foreground/30 px-3 py-1.5 text-sm hover:bg-primary-foreground/10">{c.label}</Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <div className="-mt-0 flex items-center gap-3 border-b py-3 text-sm"><Lock className="h-4 w-4 shrink-0 text-accent" />{t("privacyStrip")}</div>

        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-xl font-bold text-primary"><ShieldCheck className="h-5 w-5 text-accent" />Women-friendly jobs</h2>
            <Link to="/jobs" search={{ wf: true }} className="text-sm font-medium text-accent">See all</Link></div>
          {jobs.isLoading ? <CardSkeletons /> : jobs.isError ? <p className="text-destructive">Couldn't load jobs. Please refresh.</p> :
            <div className="grid gap-3 md:grid-cols-3">{wf.map((j) => <JobCard key={j.id} job={j} />)}</div>}
        </section>

        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold text-primary">Featured jobs</h2>
            <Link to="/jobs" className="text-sm font-medium text-accent">Browse jobs</Link></div>
          {jobs.isLoading ? <CardSkeletons /> : <div className="grid gap-3 md:grid-cols-3">{featured.map((j) => <JobCard key={j.id} job={j} />)}</div>}
        </section>

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-primary">How Find My Work works</h2>
          <ol className="grid gap-3 md:grid-cols-3">
            {[["1", "Make a free profile", "Add your skills, city and the days you're free."], ["2", "Apply in one tap", "Pick jobs that fit your timetable. Employers see your first name only."], ["3", "Get hired & paid", "Once accepted you get the venue and contact details. Payment date is shown upfront."]].map(([n, h, p]) => (
              <li key={n} className="rounded-2xl border bg-card p-4"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground">{n}</span><h3 className="mt-2 font-semibold">{h}</h3><p className="text-sm text-muted-foreground">{p}</p></li>
            ))}
          </ol>
        </section>

        <section className="mt-10 grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-secondary p-5">
            <h3 className="font-bold text-primary">For students</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex gap-2"><CalendarClock className="h-4 w-4 text-accent" />Shifts after college and on weekends</li>
              <li className="flex gap-2"><Wallet className="h-4 w-4 text-accent" />Pay and payment date shown before you apply</li>
              <li className="flex gap-2"><BadgeCheck className="h-4 w-4 text-accent" />Verified employers with student reviews</li>
              <li className="flex gap-2"><Lock className="h-4 w-4 text-accent" />Phone number hidden until you're hired</li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <h3 className="font-bold text-primary">For employers</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex gap-2"><Users className="h-4 w-4" />Reach local students for events, catering and retail</li>
              <li className="flex gap-2"><BadgeCheck className="h-4 w-4" />Get verified and build trust</li>
            </ul>
            <p className="mt-4 text-sm">{t("hiring")} <Link to="/signup" search={{ role: "employer" }} className="font-semibold text-accent">{t("postJob")} →</Link></p>
          </div>
        </section>
      </div>
    </div>
  );
}
