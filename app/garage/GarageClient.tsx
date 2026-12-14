"use client";

import Link from "next/link";
import type { Route } from "next";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { getVehicleModels, type VehicleModel } from "../lib/getVehicleModels";
import { getVehicleTrims, type VehicleTrim } from "../lib/getVehicleTrims";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { hasModel3FactoryChoices } from "../lib/model3Factory";
import { clearCompareDraft, emptyVehicle, garageWheelDimensions, prepareCalculator, readCompareDraft, type GarageVehicle, type VehicleDraft } from "./garageData";

const tags = "text-[10px] font-black uppercase tracking-[0.2em]";
const panel = "rounded-2xl border border-white/15 bg-[#131419] p-4 sm:p-5";
const field = "mt-1.5 w-full rounded-lg border border-white/15 bg-[#191a20] px-3 py-2.5 text-sm text-white focus:border-red-400 focus:outline-none disabled:opacity-50";
const primary = "rounded-lg border border-red-400/70 bg-[#d7332b] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#bc2d24] disabled:opacity-50";
const secondary = "rounded-lg border border-white/20 px-3 py-2 text-sm font-semibold text-white/85 transition hover:border-white/50";
type GarageProfile = { full_name: string; email_updates: boolean };
type Axle = "front" | "rear";
type WheelParts = { diameter: string; width: string; offset: string; legacy?: string };
function splitWheel(value: string): WheelParts {
  const parsed = garageWheelDimensions(value);
  const diameter = value.trim().match(/^([0-9]{2})\s*[x×]/i)?.[1];
  return parsed && diameter ? { diameter, ...parsed } : { diameter: "", width: "", offset: "", ...(value.trim() ? { legacy: value } : {}) };
}
function joinWheel(parts: WheelParts): string | null {
  if (parts.legacy !== undefined) return parts.legacy.trim();
  const {diameter,width,offset} = parts;
  if (![diameter,width,offset].some(Boolean)) return "";
  if (![diameter,width,offset].every(Boolean)) return null;
  const result = `${diameter}x${width} ET${offset}`;
  return Number(diameter) >= 10 && Number(diameter) <= 40 && garageWheelDimensions(result) ? result : null;
}
const columns = "id,model_year,make,model,trim,nickname,front,rear,front_tire,rear_tire";

export default function GarageClient() {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<GarageProfile | null | undefined>(undefined);
  const [showProfile, setShowProfile] = useState(false);
  const [name, setName] = useState("");
  const [updates, setUpdates] = useState(false);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [vehicles, setVehicles] = useState<GarageVehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [accountEmail, setAccountEmail] = useState("");
  const [models, setModels] = useState<VehicleModel[]>([]);
  const [trims, setTrims] = useState<VehicleTrim[]>([]);
  const [catalogState, setCatalogState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState("");
  const [edit, setEdit] = useState<{ id?: string; input: VehicleDraft } | null>(null);
  const [offerDraft, setOfferDraft] = useState(false);
  const [wheelParts, setWheelParts] = useState<Record<Axle, WheelParts>>({front:splitWheel(""),rear:splitWheel("")});
  const wheelArea = useRef<HTMLElement>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const userRef = useRef<string | null>(null);
  const suggestedName = useRef("");

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    function setAccount(next: string | null) {
      if (userRef.current !== next) {
        setVehicles([]);
        setProfile(undefined);
        setShowProfile(false);
        setName("");
        setUpdates(false);
        setEdit(null);
        setSaved("");
        setMessage("");
        setConfirmRemove(null);
        setLoading(Boolean(next));
        userRef.current = next;
      }
      setUserId(next);
      setReady(true);
    }
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccount(session?.user.id ?? null);
      setAccountEmail(session?.user.email ?? "");
      const fullName = session?.user.user_metadata?.full_name;
      suggestedName.current = typeof fullName === "string" ? fullName.trim().slice(0,100) : "";
    });
    const params = new URLSearchParams(window.location.search);
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    if (params.has("error") || fragment.has("error")) {
      window.history.replaceState(null, "", "/garage");
      setMessage("Google sign-in didn’t finish. Please try again.");
    }
    setOfferDraft(Boolean(readCompareDraft()));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase.from("garage_vehicles").select(columns).order("created_at", { ascending: false });
      if (!live || userRef.current !== userId) return;
      if (error) setMessage("Couldn’t load your garage. Refresh to try again.");
      else setVehicles((data ?? []) as GarageVehicle[]);
      setLoading(false);
    })();
    return () => { live = false; };
  }, [userId, refresh]);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    supabase.from("garage_profiles").select("full_name,email_updates").maybeSingle().then(({data,error}) => {
      if (!live || userRef.current !== userId) return;
      if (error) setMessage("Couldn’t load your account settings. Refresh to try again.");
      else {
        setProfile(data);
        setName(data?.full_name ?? suggestedName.current);
        setUpdates(data?.email_updates ?? false);
      }
    });
    return () => { live = false; };
  }, [userId]);

  useEffect(() => {
    if (!userId || catalogState !== "loading") return;
    let live = true;
    Promise.all([getVehicleModels(), getVehicleTrims()]).then(([m,t]) => {
      if (!live) return;
      setModels(m);
      setTrims(t);
      setCatalogState(m.length && t.length ? "ready" : "unavailable");
    }).catch(() => { if (live) setCatalogState("unavailable"); });
    return () => { live = false; };
  }, [userId, catalogState]);

  async function signInWithGoogle() {
    setBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: new URL("/garage", window.location.origin).toString(),
          queryParams: { prompt: "select_account" },
        },
      });
      if (!error) return;
      setMessage("Couldn’t start Google sign-in. Please try again.");
    } catch { setMessage("Couldn’t connect. Please try again."); }
    setBusy(false);
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (!userId || !name.trim() || profile === undefined) return;
    const active = userId;
    const row = { full_name: name.trim(), email_updates: updates };
    setBusy(true); setMessage(""); setSaved("");
    try {
      const query = supabase.from("garage_profiles");
      const result = await (profile ? query.update(row).eq("owner_id", active) : query.insert(row)).select("full_name,email_updates").single();
      if (userRef.current !== active) return;
      if (result.error || !result.data) { setMessage("Couldn’t save your account settings. Try again."); return; }
      setProfile(result.data);
      setShowProfile(false);
      if (profile) setSaved("Account settings saved.");
    } catch { if (userRef.current === active) setMessage("Couldn’t connect. Try again."); }
    finally { setBusy(false); }
  }

  function start(input: VehicleDraft = emptyVehicle, id?: string) {
    setMessage(""); setSaved(""); setConfirmRemove(null);
    setWheelParts({front:splitWheel(input.front),rear:splitWheel(input.rear)});
    setEdit({ id, input });
  }

  function change<K extends keyof VehicleDraft>(key: K, value: VehicleDraft[K]) {
    setEdit((current) => current && ({
      ...current,
      input: {
        ...current.input, [key]: value,
        ...(key === "make" ? { model: "", trim: "" } : key === "model" ? { trim: "" } : {}),
      },
    }));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit || !userId) return;
    const input = Object.fromEntries(Object.entries(edit.input).map(([k,v])=>[k,v.trim()])) as VehicleDraft;
    const model_year = Number(input.model_year);
    if (!input.make || !input.model || !input.trim || !Number.isInteger(model_year) || model_year < 1900 || model_year > 2100) {
      setMessage("Choose a valid model year, make, model and trim."); return;
    }
    const front=joinWheel(wheelParts.front), rear=joinWheel(wheelParts.rear);
    if (front===null || rear===null) {
      setMessage(`Enter diameter, width, and offset for the ${front===null?"front":"rear"} wheels, or leave all three blank.`);
      return;
    }
    const record = { ...input, front, rear, model_year };
    const active = userId;
    setBusy(true); setMessage(""); setSaved("");
    try {
      const query = supabase.from("garage_vehicles");
      const result = await (edit.id ? query.update(record).eq("id",edit.id) : query.insert(record)).select(columns).single();
      if (userRef.current !== active) return;
      if (result.error || !result.data) { setMessage("Couldn’t save this vehicle. Your changes are still here. Try again."); return; }
      const row = result.data as GarageVehicle;
      setVehicles((prev) => edit.id ? prev.map((item) => item.id === row.id ? row : item) : [row,...prev]);
      clearCompareDraft(); setOfferDraft(false); setEdit(null); setSaved("Vehicle saved.");
    } catch { if (userRef.current === active) setMessage("Couldn’t connect. Your changes are still here."); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    if (!userId) return;
    const active = userId;
    setBusy(true); setMessage(""); setSaved("");
    try {
      const { data, error } = await supabase.from("garage_vehicles").delete().eq("id", id).select("id").single();
      if (userRef.current !== active) return;
      if (error || !data) { setMessage("Couldn’t remove this vehicle. Try again."); return; }
      setVehicles((prev) => prev.filter((item) => item.id !== id));
      setConfirmRemove(null); setSaved("Vehicle removed.");
    } catch { if (userRef.current === active) setMessage("Couldn’t connect. Try again."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    setBusy(true); setMessage(""); setSaved(""); clearCompareDraft(); setOfferDraft(false);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setMessage("Couldn’t sign out. Try again.");
    } catch { setMessage("Couldn’t sign out. Try again."); }
    finally { setBusy(false); }
  }

  const input = edit?.input;
  const knownMake = models.some((m) => m.make === input?.make);
  const knownModel = models.some((m) => m.make === input?.make && m.model === input?.model);
  const modelChoices = models.filter((m) => m.make === input?.make);
  const trimChoices = trims.filter((t) => t.make === input?.make && t.model === input?.model);
  function choice(label: string, key: "make" | "model" | "trim", options: Array<[string,string]>, disabled = false) {
    if (!input) return null;
    const value = input[key];
    if (catalogState === "unavailable" || (value && !options.some(([k]) => k === value))) {
      return <Label name={label}><input required maxLength={key === "trim" ? 120 : 100} className={field} value={value} onChange={(e)=>change(key,e.target.value)} /></Label>;
    }
    return <Label name={label}><select required aria-label={label} className={field} disabled={disabled || catalogState === "loading"} value={value} onChange={(e)=>change(key,e.target.value)}><option value="">Select {label.toLowerCase()}</option>{options.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></Label>;
  }

  return <main className="min-h-[calc(100vh-4rem)] bg-[radial-gradient(ellipse_at_top_right,#43222280,transparent_48%)] bg-[#090a0c] px-5 py-9 text-white sm:px-8 sm:py-14">
    <div className="mx-auto max-w-3xl">
      {edit && <button type="button" className="mb-5 text-sm text-white/70 hover:text-white" disabled={busy} onClick={()=>{setEdit(null);setMessage("");}}>← My Garage</button>}
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div><p className={tags+" text-red-400"}>{edit ? "Your vehicle" : "Your private workspace"}</p>
          <h1 className="my-2 text-5xl font-black tracking-[-0.065em] sm:text-6xl">{edit ? edit.id ? "Edit vehicle" : "Add a vehicle" : "My Garage"}</h1>
          <p className="max-w-lg text-sm leading-relaxed text-white/65">{edit ? "Save the car first. You can add the wheel setup any time." : "Save your cars, keep your wheel specs handy, and compare what fits next."}</p>
        </div>
        {userId && !edit && <div className="flex flex-wrap gap-2">{profile && !showProfile && <button type="button" className={secondary} onClick={()=>{setName(profile.full_name);setUpdates(profile.email_updates);setSaved("");setMessage("");setShowProfile(true);}}>Account settings</button>}<button type="button" onClick={signOut} disabled={busy} className={secondary}>Sign out</button></div>}
      </header>
      {message && <p role="alert" className="mb-4 rounded-lg border border-red-400/40 bg-red-950/50 p-3 text-sm text-red-100">{message}</p>}
      {saved && <p role="status" className="mb-4 text-sm text-green-300">{saved}</p>}
      {!ready ? <p role="status">Opening your garage…</p> :
       !isSupabaseConfigured ? <p role="status">Garage sign-in is unavailable in this environment.</p> :
       !userId ? <div className={panel+" max-w-lg space-y-3"}>
        <h2 className="text-xl font-bold">Sign in or create an account</h2>
        <p className="text-sm text-white/65">Use your Google account to open your private garage. No separate password needed.</p>
        <button type="button" disabled={busy} onClick={signInWithGoogle} className={primary}>{busy ? "Opening Google…" : "Continue with Google"}</button>
        <p className="text-xs text-white/65">Your name and verified email are required. <Link href="/garage/privacy" className="underline">Garage privacy</Link></p>
      </div> : profile === undefined ? (!message && <p role="status">Loading account settings…</p>) : (!profile || showProfile) ?
      <form onSubmit={saveProfile} className={panel+" max-w-lg space-y-4"}>
        <h2 className="text-xl font-bold">{profile ? "Account settings" : "Finish setting up your account"}</h2>
        <Label name="Name"><input autoComplete="name" maxLength={100} required className={field} value={name} onChange={(e)=>setName(e.target.value)} /></Label>
        <label className="flex items-start gap-2 text-sm text-white/75">
          <input type="checkbox" checked={updates} className="mt-0.5 h-4 w-4 accent-red-500" onChange={(e)=>setUpdates(e.target.checked)} />
          Email me occasional Offset Lab product updates. Optional.
        </label>
        <p className="text-xs text-white/65">You can turn off updates here any time. <Link href="/garage/privacy" className="underline">Garage privacy</Link></p>
        <div className="flex gap-2"><button className={primary} disabled={busy||!name.trim()}>{busy ? "Saving…" : profile ? "Save settings" : "Continue to My Garage"}</button>{profile && <button type="button" disabled={busy} className={secondary} onClick={()=>{setShowProfile(false);setMessage("");}}>Cancel</button>}</div>
      </form> : edit && input ? <form className={panel+" max-w-xl space-y-4"} onSubmit={save}>
        <fieldset disabled={busy} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Label name="Model year"><input required type="number" inputMode="numeric" min="1900" max="2100" className={field} value={input.model_year} onChange={(e)=>change("model_year",e.target.value)} /></Label>
            {choice("Make","make",Array.from(new Set(models.map(m=>m.make))).sort().map(m=>[m,m]))}
          </div>
          {choice("Model","model",modelChoices.map(m=>[m.model,m.display_name??m.model]),!knownMake)}
          {choice("Trim","trim",trimChoices.map(t=>[t.trim,t.display_name??t.trim]),!knownModel)}
          <Label name="Nickname (optional)"><input maxLength={60} className={field} value={input.nickname} onChange={(e)=>change("nickname",e.target.value)} /></Label>
          {catalogState === "loading" && <p role="status" className="text-sm text-white/60">Loading the vehicle catalog…</p>}
          <section ref={wheelArea} tabIndex={-1} aria-labelledby="wheel-setup" className="space-y-3 scroll-mt-24">
            <div>
              <h2 id="wheel-setup" className="text-lg font-bold">Wheel &amp; tire setup <span className="text-xs font-normal text-white/55">(optional)</span></h2>
              <p className="text-xs text-white/65">Enter what’s on the car now, or leave these blank and add them later.</p>
            </div>
            {(["front","rear"] as const).map((axle)=>{
              const name=axle==="front"?"Front":"Rear";
              const spec=wheelParts[axle];
              const tireKey=`${axle}_tire` as const;
              return <fieldset key={axle} className="space-y-3 rounded-xl border border-white/15 px-3 pb-3">
                <legend className="px-1 text-sm font-bold">{name} wheels &amp; tires</legend>
                {axle==="rear" && (joinWheel(wheelParts.front)||input.front_tire) && <button type="button" className={secondary} onClick={()=>{
                  setWheelParts(prev=>({...prev,rear:{...prev.front}}));
                  change("rear_tire",input.front_tire);
                }}>Copy front setup to rear</button>}
                {spec.legacy!==undefined ? <div className="space-y-2">
                  <Label name={`${name} wheel (saved format)`}><input maxLength={60} className={field} value={spec.legacy} onChange={(e)=>setWheelParts(prev=>({...prev,[axle]:{...prev[axle],legacy:e.target.value}}))}/></Label>
                  <button type="button" className={secondary} onClick={()=>setWheelParts(prev=>({...prev,[axle]:splitWheel("")}))}>Enter wheel dimensions instead</button>
                </div> : <>
                  <div className="grid grid-cols-3 gap-2">
                    {([["Diameter (in)","diameter","1","10","40"],["Width (in)","width","any","3","25"],["Offset (mm)","offset","1","-200","200"]] as const).map(([label,key,step,min,max])=><Label name={label} key={key}><input aria-label={`${name} ${label}`} type="number" step={step} min={min} max={max} className={field} value={spec[key]} onChange={e=>setWheelParts(prev=>({...prev,[axle]:{...prev[axle],[key]:e.target.value}}))}/></Label>)}
                  </div>
                  <p className="text-xs text-white/55">Example: 20 × 9 ET+26 means diameter 20, width 9, offset 26.</p>
                </>}
                <Label name={`${name} tire size`}><input maxLength={60} className={field} value={input[tireKey]} onChange={(e)=>change(tireKey,e.target.value)} /></Label>
                <p className="text-xs text-white/55">Example: 245/35R20</p>
              </fieldset>;
            })}
          </section>
          <p className="text-xs text-white/60">Only your account can see these saved vehicles.</p>
          <button className={primary+" w-full"} disabled={catalogState === "loading"}>{busy ? "Saving…" : "Save vehicle"}</button>
        </fieldset>
      </form> : <>
        <button type="button" onClick={()=>start()} disabled={loading} className={primary+" mb-6 w-full sm:w-auto"}>＋ Add Vehicle</button>
        {offerDraft && <div className={panel+" mb-5 flex flex-wrap items-center justify-between gap-3"}><p className="text-sm text-white/70">A setup from Compare is ready to save.</p><div className="flex gap-2"><button type="button" className={secondary} onClick={()=>start({...emptyVehicle,...readCompareDraft()})}>Review setup</button><button type="button" className={secondary} onClick={()=>{clearCompareDraft();setOfferDraft(false);}}>Dismiss</button></div></div>}
        <h2 className={tags+" mb-3 text-white/60"}>Your vehicles {!loading && <span className="ml-2 text-white/45">{vehicles.length} saved</span>}</h2>
        {loading ? <p role="status">Loading vehicles…</p> : !vehicles.length && !message ? <div className={panel}><p className="text-sm text-white/70">No vehicles are showing in this garage.</p>{accountEmail && <p className="mt-1 break-all text-xs text-white/60">Signed in as {accountEmail}</p>}<button type="button" className={secondary+" mt-3"} onClick={()=>{setMessage("");setLoading(true);setRefresh(n=>n+1);}}>Reload vehicles</button></div> : null}
        <div className="grid gap-3">{vehicles.map((car)=>{
          const modelLabel = models.find(m=>m.make===car.make && m.model===car.model)?.display_name ?? car.model;
          const trimLabel = trims.find(t=>t.make===car.make && t.model===car.model && t.trim===car.trim)?.display_name ?? car.trim;
          const compare = new URLSearchParams({make:car.make,model:car.model,trim:car.trim});
          if (hasModel3FactoryChoices(car.make,car.model,car.trim) && car.model_year >= 2017) compare.set("factoryGeneration",car.model_year <= 2023 ? "2017-2023" : "2024-plus");
          return <article key={car.id} className={panel+" bg-gradient-to-br from-[#1d1e24] to-[#111216]"}>
            <div className="flex min-h-14 items-center justify-between gap-3">
              <div className="min-w-0">
                <div className={tags+" text-white/60"}>{car.model_year} · {car.make}</div>
                <h3 className="mt-1 break-words text-2xl font-black tracking-tight">{car.nickname || modelLabel}</h3>
                <p className="text-sm text-white/60">{car.nickname ? modelLabel+" · " : ""}{trimLabel}</p>
              </div>
              <VehicleSilhouette make={car.make} model={modelLabel} />
            </div>
            <div className="my-3 grid grid-cols-2 gap-3 border-t border-white/15 pt-3 text-sm">
              {[["Front",car.front,car.front_tire],["Rear",car.rear,car.rear_tire]].map(([label,wheel,tire])=><div key={label}><div className={tags+" text-white/55"}>{label}</div><strong className="mt-1 block break-words">{wheel||"Not added yet"}</strong>{tire&&<span className="break-words text-xs text-white/60">{tire}</span>}</div>)}
            </div>
            <div className="flex flex-wrap gap-2">
              {([["front",car.front],["rear",car.rear]] as const).filter(([,spec])=>garageWheelDimensions(spec)).map(([axle,spec])=><a key={axle} className={secondary} href="/wheel-offset-calculator#wheel-offset-tool" onClick={(e)=>{if (!prepareCalculator(spec)) {e.preventDefault();setMessage("Couldn’t hand off your wheel. You can enter it directly in the calculator.");}}}>Compare {axle} wheel</a>)}
              <Link href={("/compare?"+compare) as Route} className={secondary}>Factory Compare</Link>
              <Link href="/torque" className={secondary}>Torque Hub</Link>
              <button type="button" className={primary} disabled={busy} onClick={()=>{
                const {id,model_year,...rest}=car;
                start({ ...rest, model_year:String(model_year) },id);
                requestAnimationFrame(()=>{wheelArea.current?.scrollIntoView({block:"start"});wheelArea.current?.focus({preventScroll:true});});
              }}>{car.front||car.rear||car.front_tire||car.rear_tire?"Edit wheel setup":"Add wheel setup"}</button>
              <button type="button" className={secondary} disabled={busy} onClick={()=>{const {id,model_year,...rest}=car;start({ ...rest, model_year:String(model_year) },id);}}>Edit vehicle</button>
              <button type="button" className={secondary} disabled={busy} onClick={()=>setConfirmRemove(car.id)}>Remove</button>
            </div>
            {confirmRemove === car.id && <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3"><p className="text-sm">Remove this vehicle and its saved setup?</p><button type="button" disabled={busy} onClick={()=>remove(car.id)} className={primary}>Remove vehicle</button><button type="button" disabled={busy} onClick={()=>setConfirmRemove(null)} className={secondary}>Keep it</button></div>}
          </article>;
        })}</div>
      </>}
      <p className="mt-5 text-xs text-white/55">Fitment, Compare, and Torque Hub stay open without signing in.</p>
    </div>
  </main>;
}

function VehicleSilhouette({ make, model }: { make: string; model: string }) {
  const truck = /4\s*runner/i.test(model);
  const model3 = /^tesla$/i.test(make) && /model\s*3/i.test(model);
  const body = truck
    ? "M4 31V17L17 12 30 7H76l15 12 22 4 7 5v8h-15l-4-9H88l-5 9H43l-4-9H25l-4 9H5Z"
    : model3
    ? "M3 29 12 22 34 17 49 9Q64 5 80 10L98 19 112 23 120 29 120 34 110 35H98l-5-7H81l-4 7H43l-4-7H27l-5 7H6z"
    : "M5 27 16 21 34 19 44 12h36l13 10 20 3 6 5v6h-13l-4-8H85l-4 8H42l-4-8H23l-4 8H5z";
  const window = truck ? "m19 15 14-7h42l13 11H16Z" : model3 ? "m36 18 15-8q15-4 28 1l14 8Z" : "m39 19 7-6h33l9 8Z";
  return <svg aria-hidden="true" className="h-10 w-[88px] shrink-0 text-slate-400/65 sm:w-[118px]" viewBox="0 0 124 45">
    <path d={body} fill="currentColor" fillOpacity=".25" stroke="currentColor" strokeWidth="1.5" />
    <path d={window} fill="#121318" stroke="currentColor" strokeWidth="1" />
    <circle cx={truck ? 32 : 31} cy="35" r="7" fill="#191a20" stroke="currentColor" />
    <circle cx={truck ? 95 : model3 ? 88 : 93} cy="35" r="7" fill="#191a20" stroke="currentColor" />
  </svg>;
}

function Label({ name, children }: { name: string; children: ReactNode }) {
  return <label className="block"><span className={tags+" text-white/65"}>{name}</span>{children}</label>;
}
