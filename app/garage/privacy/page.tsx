import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "My Garage Privacy",
  alternates: { canonical: "/garage/privacy" },
};

const supportEmail = "offsetlabsupport@gmail.com";

export default function GaragePrivacy() {
  return <main className="min-h-screen bg-[#090a0c] px-5 py-12 text-white">
    <article className="mx-auto max-w-2xl space-y-6 text-white/80">
      <Link href="/" className="text-sm text-red-300">← Offset Lab</Link>
      <h1 className="text-4xl font-black tracking-tight text-white">My Garage Privacy Policy</h1>
      <p>This policy explains how Offset Lab handles data for My Garage. You do not need an account to use Fitment, Compare, or Torque Hub.</p>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">What we collect and why</h2>
        <p>When you sign in with Google, our authentication service receives your Google account identifier, verified email address, and basic profile details, which can include your name and profile image. We use this information to sign you in and link your session to the right account. We do not request access to Gmail, Drive, contacts, or other Google services.</p>
        <p>My Garage requires a name and verified email. We store the name you enter, your email-update choice, and the vehicles and wheel and tire information you choose to save. Other Offset Lab users cannot see your saved garage.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">Who processes information</h2>
        <p>Google handles the Google sign-in step. Supabase provides account authentication and stores Garage data. Vercel hosts Offset Lab and provides site-traffic analytics. We do not sell Google account information or use it for targeted advertising.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">Updates, retention, and deletion</h2>
        <p>Offset Lab product updates are optional and separate from sign-in. Change your choice under Account settings in My Garage. We keep your account and saved setups so you can return to them. You can edit your name or remove saved vehicles whenever you sign in.</p>
        <p>To request access, correction, or deletion of your account and saved setups, email <a className="break-all text-red-300 underline" href={`mailto:${supportEmail}`}>{supportEmail}</a> from the address you use to sign in. We verify requests before acting. Do not send passwords or sign-in codes. You can also revoke Offset Lab’s connection from your Google Account; revoking access does not on its own delete your Garage data.</p>
      </section>
    </article>
  </main>;
}
