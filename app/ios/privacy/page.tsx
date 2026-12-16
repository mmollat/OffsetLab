import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offset Lab for iOS Privacy Policy",
  alternates: { canonical: "/ios/privacy" },
};

export default function IOSPrivacyPage() {
  return (
    <main className="min-h-screen bg-[#090a0c] px-5 py-12 text-white">
      <article className="mx-auto max-w-2xl space-y-6 text-white/80">
        <Link href="/ios/support" className="text-red-300 underline">iPhone app support</Link>
        <h1 className="text-4xl font-black tracking-tight text-white">Offset Lab for iOS Privacy Policy</h1>
        <p>This policy applies to the public Offset Lab iPhone and iPad app. You can use Fitment, Compare, Tuner, and Torque Hub without creating an account. See the separate <Link className="text-red-300 underline" href="/garage/privacy">My Garage web policy</Link> when using the website.</p>
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-white">My Garage and authentication</h2>
          <p>If you use My Garage, Apple or Google verifies your identity. Our authentication service receives an account identifier, email address, and any basic profile details the provider supplies. If you choose Hide My Email with Apple, we receive the relay address instead of your personal address. We do not receive your Apple or Google password or ask for access to email, contacts, or files.</p>
          <p>We store the name you enter, your optional product-update preference, and the vehicle and wheel or tire information you save. These details let us operate your private Garage and sync it between the app and website. Your sign-in session is stored securely on your device.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-white">Service providers and support</h2>
          <p>Supabase provides account authentication and stores Garage data. Apple or Google processes your sign-in under its own privacy policy. Our service provider may process standard connection and request information for service operation and security. We do not sell your account data or use it to track you across other companies’ apps or websites for advertising.</p>
          <p>If you contact support, we receive the information you choose to send and use it to respond and troubleshoot. Please do not include passwords or one-time codes.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-white">Retention, deletion, and your choices</h2>
          <p>We keep your Garage account and saved vehicles while your account is active so you can return to them. Product updates are optional; contact support if you want to change that preference.</p>
          <p>To delete your account, open Tools → My Garage → Delete account in the app and verify your identity. This removes your Offset Lab account, Garage profile, and saved vehicles from the active service. It does not delete your Apple or Google account. Backup or security records may remain until they expire under applicable retention policies; we may retain information when legally required. We keep support correspondence as needed to respond and resolve the issue.</p>
          <p>For access, correction, or deletion help, email <a className="break-all text-red-300 underline" href="mailto:offsetlabsupport@gmail.com">offsetlabsupport@gmail.com</a>. We may need to verify that you own the account before acting.</p>
        </section>
      </article>
    </main>
  );
}
