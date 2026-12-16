import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offset Lab for iOS Support",
  alternates: { canonical: "/ios/support" },
};

export default function IOSSupportPage() {
  return (
    <main className="min-h-screen bg-[#090a0c] px-5 py-12 text-white">
      <article className="mx-auto max-w-2xl space-y-6 text-white/80">
        <Link href="/" className="text-red-300 underline">← Offset Lab</Link>
        <h1 className="text-4xl font-black tracking-tight text-white">Offset Lab for iOS Support</h1>
        <p>Get help with wheel fitment comparisons, torque references, and My Garage.</p>
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-white">Contact us</h2>
          <p>Email <a className="break-all text-red-300 underline" href="mailto:offsetlabsupport@gmail.com">offsetlabsupport@gmail.com</a>. For app issues, include your app version, device model, and what you were trying to do. For a spec correction, include the vehicle year, make, model, trim, and the manufacturer reference if available. Never send a password or verification code.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-white">Account help</h2>
          <p>Use the same sign-in method you originally used to find your saved vehicles. To remove your Offset Lab account and saved vehicles, choose Tools → My Garage → Delete account and follow the verification steps. If you cannot sign in, contact support for help.</p>
        </section>
        <p><Link href="/ios/privacy" className="text-red-300 underline">iPhone app privacy policy</Link></p>
      </article>
    </main>
  );
}
