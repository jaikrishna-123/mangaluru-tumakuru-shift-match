import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Page } from "@/components/app/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login – Find My Work" }, { name: "description", content: "Log in to Find My Work." }, { property: "og:title", content: "Login – Find My Work" }, { property: "og:description", content: "Log in to Find My Work." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Login,
});
const schema = z.object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(6, "At least 6 characters") });

function Login() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = schema.safeParse({ email: f.get("email"), password: f.get("password") });
    if (!p.success) { setErr(p.error.issues[0]?.message ?? "Invalid"); return; }
    setBusy(true); setErr("");
    const { error } = await supabase.auth.signInWithPassword(p.data);
    setBusy(false);
    if (error) setErr(error.message.includes("confirm") ? "Please confirm your email first." : "Wrong email or password.");
    else { toast.success("Welcome back!"); void navigate({ to: "/jobs" }); }
  }
  return (
    <Page>
      <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4 rounded-2xl border bg-card p-6" noValidate>
        <h1 className="text-2xl font-bold text-primary">Login</h1>
        <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" /></div>
        <div><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="current-password" /></div>
        {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
        <Button type="submit" className="w-full" disabled={busy}>{busy ? "Logging in…" : "Login"}</Button>
        <p className="text-center text-sm">New here? <Link to="/signup" className="font-medium text-accent">Create an account</Link></p>
      </form>
    </Page>
  );
}
