import { formatTorqueRange } from "./lib/torqueRangeOverrides";
import Link from "next/link";
import type { Route } from "next";
import { FitmentSeoPage, getFitmentSeoPages } from "./lib/getFitmentSeoPages";
import { getVerifiedTorqueSeoPages, VerifiedTorqueSeoPage } from "./lib/getVerifiedTorqueSeoPages";

const tools: ReadonlyArray<{
  number: string;
  title: string;
  description: string;
  href: Route;
  cta: string;
}> = [
  {
    number: "01",
    title: "Fitment",
    description: "Vehicle-specific wheel and tire recommendations built around your stance and driving goal.",
    href: "/fitment",
    cta: "Build your setup",
  },
  {
    number: "02",
    title: "Compare",
    description: "See factory specs and your selected setup side by side, including poke and inner clearance.",
    href: "/compare",
    cta: "Compare fitment",
  },
  {
    number: "03",
    title: "Gallery",
    description: "Explore real vehicles and verified builds filtered by the platform you actually drive.",
    href: "/gallery",
    cta: "Browse builds",
  },
  {
    number: "04",
    title: "Torque Hub",
    description: "Look up vehicle-specific wheel torque specs and practical installation guidance.",
    href: "/torque",
    cta: "Find torque specs",
  },
  {
    number: "05",
    title: "Offset Calculator",
    description: "Advanced utility for comparing two known wheel specs. It calculates dimensional changes, not vehicle compatibility.",
    href: "/wheel-offset-calculator",
    cta: "Compare measurements",
  },
] as const;

const fallbackVerifiedTorquePages = [
  {
    title: "Toyota 6th Gen 4Runner wheel torque",
    spec: "97 ft-lb / 131 Nm",
    href: "/torque/toyota/6th-gen-4runner",
  },
  {
    title: "Cadillac CT4-V / CT5-V Blackwing wheel torque",
    spec: "140 ft-lb / 190 Nm",
    href: "/torque/cadillac/alpha2-ct4-v-ct5-v-blackwing",
  },
  {
    title: "Subaru ZD8 BRZ wheel torque",
    spec: "89 ft-lb / 120 Nm",
    href: "/torque/subaru/zn8-zd8-brz",
  },
] as const;

function formatTorquePageCard(page: VerifiedTorqueSeoPage) {
  const primarySpec = page.specs.find((spec) => spec.categorySlug === "wheels") ?? page.specs[0];
  const ftLb = primarySpec?.torqueFtLb !== null && primarySpec?.torqueFtLb !== undefined
    ? `${primarySpec.torqueFtLb} ft-lb`
    : null;
  const nm = primarySpec?.torqueNm !== null && primarySpec?.torqueNm !== undefined
    ? `${primarySpec.torqueNm} Nm`
    : null;

  return {
    title: `${page.makeName} ${page.generationName} ${primarySpec?.fastener ?? "torque"}`,
    spec: primarySpec?.range
      ? formatTorqueRange(primarySpec.range)
      : [ftLb, nm].filter(Boolean).join(" / ") || "Verified spec",
    href: page.urlPath,
  };
}

function formatFitmentPageCard(page: FitmentSeoPage) {
  const primaryPreset =
    page.trims[0]?.presets.find((preset) => preset.style === "flush") ??
    page.trims[0]?.presets[0];

  return {
    title: `${page.makeName} ${page.modelName} fitment`,
    spec: primaryPreset
      ? `${primaryPreset.front} / ${primaryPreset.rear}`
      : `${page.trims.length} trim${page.trims.length === 1 ? "" : "s"}`,
    href: page.urlPath,
  };
}

async function getHomepageFitmentCards() {
  const pages = await getFitmentSeoPages();

  return pages.slice(0, 3).map(formatFitmentPageCard);
}

async function getHomepageTorqueCards() {
  const pages = await getVerifiedTorqueSeoPages();
  const prioritySlugs = [
    "6th-gen-4runner",
    "alpha2-ct4-v-ct5-v-blackwing",
    "zn8-zd8-brz",
  ];

  const sortedPages = [...pages].sort((a, b) => {
    const aPriority = prioritySlugs.indexOf(a.generationSlug);
    const bPriority = prioritySlugs.indexOf(b.generationSlug);

    if (aPriority !== -1 || bPriority !== -1) {
      return (aPriority === -1 ? 99 : aPriority) - (bPriority === -1 ? 99 : bPriority);
    }

    return `${a.makeName} ${a.generationName}`.localeCompare(`${b.makeName} ${b.generationName}`);
  });

  return sortedPages.slice(0, 3).map(formatTorquePageCard);
}

export default async function Home() {
  const [fitmentCards, verifiedTorquePages] = await Promise.all([
    getHomepageFitmentCards(),
    getHomepageTorqueCards(),
  ]);
  const torqueCards = verifiedTorquePages.length > 0 ? verifiedTorquePages : fallbackVerifiedTorquePages;

  return (
    <main className="bg-[#050506] text-white">
      <section className="relative isolate overflow-hidden border-b border-white/10 sm:min-h-[660px] lg:min-h-[calc(100svh-73px)]">
        <div
          className="absolute inset-0 -z-30 bg-cover bg-[72%_center] md:bg-center"
          style={{ backgroundImage: "url('/home-hero.png')" }}
        />
        <div className="absolute inset-0 -z-20 bg-gradient-to-r from-black via-black/85 to-black/5" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#050506] via-transparent to-black/25" />

        <div className="mx-auto flex min-h-[620px] max-w-7xl items-center px-6 py-16 sm:min-h-[570px] sm:pb-28 sm:pt-20 lg:min-h-[calc(100svh-163px)] lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">
              Precision fitment. No guesswork.
            </p>
            <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-[82px]">
              Build the Stance
              <span className="block text-red-500">You Want.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-white/62 sm:text-lg">
              Find the wheel, offset, tire, torque specs, and visual references that fit your car.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/fitment"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-red-600 px-7 text-sm font-black uppercase tracking-[0.12em] text-white transition hover:bg-red-500"
              >
                Start Fitment
              </Link>
              <Link
                href="/gallery"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/25 bg-black/20 px-7 text-sm font-black uppercase tracking-[0.12em] text-white backdrop-blur transition hover:border-white/50 hover:bg-white/5"
              >
                Browse Builds
              </Link>
            </div>

            <div className="mt-5">
              <a
                href="https://apps.apple.com/us/app/offset-lab/id6847720980"
                className="inline-flex min-h-11 items-center gap-2.5 rounded-md border border-white/35 bg-black/65 px-4 text-sm font-semibold text-white transition hover:border-white/70 hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <svg aria-hidden="true" width="16" height="20" viewBox="0 0 16 20" fill="none" className="shrink-0">
                  <rect x="3.25" y="1.25" width="9.5" height="17.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M7 16h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Download on the App Store
              </a>
            </div>

            <Link
              href="/gallery"
              className="mt-6 inline-flex items-center gap-3 text-sm font-semibold text-white/65 transition hover:text-white"
            >
              Explore verified builds <span className="text-red-500">-&gt;</span>
            </Link>
          </div>
        </div>

        <div className="relative border-t border-white/10 bg-black/75 backdrop-blur-md sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-black/55">
          <div className="mx-auto grid max-w-7xl divide-y divide-white/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
            <TrustItem label="Vehicle-Specific Data" copy="Built around your exact platform" />
            <TrustItem label="Real Fitment Math" copy="Poke, clearance, and diameter" />
            <TrustItem label="Verified Builds" copy="Real-world visual references" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-9 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-red-500">Offset Lab Tools</p>
            <h2 className="mt-4 text-3xl font-black tracking-[-0.03em] sm:text-5xl">
              Everything Your Setup Needs.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-white/45">
            Start with fitment, validate the numbers, then see how it looks on real vehicles.
          </p>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 md:grid-cols-2">
          {tools.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="group relative min-h-64 bg-[#0a0a0c] p-7 transition hover:bg-[#101014] sm:p-9"
            >
              <span className="text-xs font-bold tracking-[0.25em] text-red-500">{tool.number}</span>
              <h3 className="mt-8 text-3xl font-black tracking-[-0.03em]">{tool.title}</h3>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/48">{tool.description}</p>
              <span className="absolute bottom-8 left-9 text-sm font-bold text-white/75 transition group-hover:text-red-400">
                {tool.cta} -&gt;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {fitmentCards.length > 0 ? (
        <section className="border-t border-white/10 bg-[#050506] px-6 py-16 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-red-500">
                  Fitment Guides
                </p>
                <h2 className="mt-4 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
                  Popular wheel and tire starting points.
                </h2>
              </div>
              <Link
                href="/fitment/guides"
                className="text-sm font-bold text-white/65 transition hover:text-red-400"
              >
                Browse Fitment Guides -&gt;
              </Link>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {fitmentCards.map((item) => (
                <Link
                  key={item.href}
                  href={{ pathname: item.href }}
                  className="group rounded-xl border border-white/10 bg-white/[0.025] p-6 transition hover:border-red-400/50 hover:bg-red-500/[0.06]"
                >
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-300">
                    Fitment
                  </p>
                  <h3 className="mt-4 text-lg font-black leading-tight">{item.title}</h3>
                  <p className="mt-4 text-2xl font-black tracking-[-0.03em] text-white">
                    {item.spec}
                  </p>
                  <span className="mt-5 inline-block text-xs font-bold text-red-400 transition group-hover:text-red-300">
                    View fitment guide -&gt;
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-t border-white/10 bg-[#08090c] px-6 py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-red-500">
                Verified Torque Specs
              </p>
              <h2 className="mt-4 text-3xl font-black tracking-[-0.03em] sm:text-4xl">
                Fast answers for high-risk fasteners.
              </h2>
            </div>
            <Link
              href="/torque"
              className="text-sm font-bold text-white/65 transition hover:text-red-400"
            >
              Open Torque Hub -&gt;
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {torqueCards.map((item) => (
              <Link
                key={item.href}
                href={{ pathname: item.href }}
                className="group rounded-xl border border-white/10 bg-black/35 p-6 transition hover:border-red-400/50 hover:bg-red-500/[0.06]"
              >
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300">
                  Verified
                </p>
                <h3 className="mt-4 text-lg font-black leading-tight">{item.title}</h3>
                <p className="mt-4 text-3xl font-black tracking-[-0.04em] text-white">
                  {item.spec}
                </p>
                <span className="mt-5 inline-block text-xs font-bold text-red-400 transition group-hover:text-red-300">
                  View source-backed spec -&gt;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function TrustItem({ label, copy }: { label: string; copy: string }) {
  return (
    <div className="py-4 sm:px-6 sm:py-5 first:sm:pl-0">
      <p className="text-xs font-black uppercase tracking-[0.13em] text-white/88">{label}</p>
      <p className="mt-1 text-xs text-white/38">{copy}</p>
    </div>
  );
}
