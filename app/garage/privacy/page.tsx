import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "My Garage privacy | Offset Lab" };

export default function GaragePrivacy() {
  return <main className="min-h-screen bg-[#090a0c] px-5 py-12 text-white">
    <article className="mx-auto max-w-2xl space-y-5">
      <Link href="/garage" className="text-sm text-red-300">← My Garage</Link>
      <h1 className="text-4xl font-black tracking-tight">My Garage privacy</h1>
      <p className="text-white/75">My Garage requires a name and a verified email address. When you sign in with Google, we receive your basic profile and verified email for account access. We store your name, email-update preference, and any vehicles and wheel setups you choose to save. My Garage does not ask for Gmail, Drive, or other Google account access. Your saved garage is private to your account.</p>
      <p className="text-white/75">Product update emails are optional and separate from signing in. You can change your choice in My Garage → Account settings at any time.</p>
      <p className="text-white/75">You can edit your name or remove saved vehicles from My Garage. Fitment, Compare, and Torque Hub can be used without a Garage account.</p>
    </article>
  </main>;
}
