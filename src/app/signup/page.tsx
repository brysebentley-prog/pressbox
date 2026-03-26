"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signUpError } = await supabase.auth.signUp({ email, password });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      router.push("/login");
      return;
    }

    router.push("/onboarding");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B]">
      <div className="w-full max-w-[340px] px-6">
        <div className="text-center mb-10">
          <Link href="/" className="text-accent font-semibold text-lg tracking-tight hover:text-accent-hover transition-colors duration-200">
            PressBox
          </Link>
          <p className="text-[13px] text-[#666] mt-2">Create your account</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="text-[11px] text-[#666] block mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              required
              className="w-full rounded-md bg-[#111] border border-white/[0.06] px-3.5 py-2.5 text-[13px] text-[#eee] placeholder:text-[#444] focus:outline-none focus:border-accent/40 transition-colors duration-200"
            />
          </div>
          <div>
            <label className="text-[11px] text-[#666] block mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
              className="w-full rounded-md bg-[#111] border border-white/[0.06] px-3.5 py-2.5 text-[13px] text-[#eee] placeholder:text-[#444] focus:outline-none focus:border-accent/40 transition-colors duration-200"
            />
          </div>

          {error && <p className="text-[12px] text-red">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-md text-[13px] font-medium bg-accent text-black hover:bg-accent-hover transition-all duration-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-8 text-center space-y-3">
          <p className="text-[12px] text-[#666]">
            Already have an account?{" "}
            <Link href="/login" className="text-accent hover:text-accent-hover transition-colors duration-200">
              Log in
            </Link>
          </p>
          <Link href="/" className="text-[11px] text-[#444] hover:text-[#666] transition-colors duration-200 block">
            &larr; Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
