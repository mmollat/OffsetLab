const setups = [
  {
    title: "Flush on factory 20s",
    detail: "Owners report 12 mm spacers all around, or 15 mm front / 12 mm rear, on the factory ET28 wheels. One 15/12 owner reported no rubbing with a mild H&R drop; another lowered owner preferred 10 mm front and no rear spacer.",
    links: [
      ["F90 owner spacer thread", "https://f90.bimmerpost.com/forums/showthread/1577139/what-size-wheel-spacers-did-you-put-on-your-m5"],
      ["Owner build with 12 mm all around", "https://f90.bimmerpost.com/forums/showthread/1832253/a-little-more-fashion-grey?p=27676345"],
    ],
  },
  {
    title: "Flush on aftermarket 20s",
    detail: "A BBS LM owner ran 20x10 ET22 front / 20x11 ET24 rear with factory-size 275/35R20 and 285/35R20 Michelin PS4S tires. A wheel-maker build used 20x10 ET18 / 20x11 ET24 with 285/35R20 and 295/35R20.",
    links: [
      ["BBS LM owner setup", "https://f90.bimmerpost.com/forums/showthread/2252794/bbs-lm-20x10-20x11-michelin-ps4s-tpms-caps"],
      ["WL Forged F90 build", "https://wlforged.com/fitment/bmw/m5/f90-m5/"],
    ],
  },
  {
    title: "Aggressive on 21s",
    detail: "Two documented builds used 21x10 ET22 front / 21x11 ET24 rear with 285/30R21 and 295/30R21 Michelin PS4S. The Vision Forged build used H&R lowering springs and an 11 mm front spacer (effective ET11); that owner reported no rubbing or trimming. That spacer applies to that build, not every F90.",
    links: [
      ["BBS FI-R owner build", "https://f90.bimmerpost.com/forums/showpost.php?p=30036360"],
      ["Vision Forged owner-submitted build", "https://www.customwheeloffset.com/wheel-offset-gallery/2767407/2018-bmw-m5-vision-forged-vf008-2-hr-suspension-lowering-springs-michelin-pilot-sport-4-s"],
    ],
  },
];

export default function F90OwnerFitment() {
  return (
    <section aria-labelledby="f90-owner-setups" className="mb-10 rounded-[1.4rem] border border-white/10 bg-[#0a0b0e] p-6">
      <h2 id="f90-owner-setups" className="text-2xl font-black tracking-tight">Real-world F90 setups</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-white/65">
        Examples from owner posts and documented builds, not a popularity ranking or BMW approval.
        Check the exact tire&apos;s rolling circumference and load rating for M xDrive, plus wheel, brake, and fender clearance at your ride height.
      </p>
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        {setups.map(({ title, detail, links }) => (
          <article key={title} className="border-t border-white/10 pt-4">
            <h3 className="font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-white/65">{detail}</p>
            <ul className="mt-3 space-y-2 text-xs font-bold">
              {links.map(([label, href]) => (
                <li key={href}><a className="text-red-300 hover:underline" href={href}>{label}</a></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
