import { useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { FunctionsHttpError } from "@supabase/supabase-js";
interface PlaceSuggestion { placeId: string; text: string }
interface PlaceAutocompleteProps {
  value: string; onChange: (v: string) => void;
  onSelect?: (place: { placeId: string; description: string; lat?: number; lng?: number }) => void;
  placeholder?: string; icon?: React.ReactNode; bias?: { lat: number; lng: number; radius?: number };
}
const PlaceAutocomplete = ({ value, onChange, onSelect, placeholder, icon, bias }: PlaceAutocompleteProps) => {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const session = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const generation = useRef(0);
  const container = useRef<HTMLDivElement>(null);
  const listId = useId();
  const center = bias ?? { lat: 23.2599, lng: 77.4126 };
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!container.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => { document.removeEventListener("mousedown", close); clearTimeout(timer.current); generation.current++; };
  }, []);
  useEffect(() => { generation.current++; clearTimeout(timer.current); setSuggestions([]); setMessage(""); setOpen(false); session.current = null; }, [center.lat, center.lng]);
  const invoke = async (body: object) => {
    const { data: auth } = await supabase.auth.getSession();
    if (!auth.session) throw new Error("Sign in to search real places, or choose a pickup/destination map pin.");
    const { data, error } = await supabase.functions.invoke("places", { body });
    if (error) {
      if (error instanceof FunctionsHttpError) { const detail = await error.context.json().catch(() => null); throw new Error(detail?.error || "Place search unavailable. Choose a map pin."); }
      throw new Error("Place search unavailable. Choose a map pin.");
    }
    if (data?.error) throw new Error(data.error);
    return data;
  };
  const search = async (input: string, action = "autocomplete", version = generation.current) => {
    if (input.trim().length < 2) return;
    setLoading(true); setMessage(""); setOpen(true);
    try {
      session.current ??= crypto.randomUUID();
      const data = await invoke({ action, input, bias: { lat: center.lat, lng: center.lng }, ...(action === "autocomplete" ? { sessionToken: session.current } : {}) });
      if (version !== generation.current) return;
      setSuggestions(data.suggestions ?? []); setActive(-1);
      if (!data.suggestions?.length) setMessage("No places found. Try a fuller address, Search, or choose a map pin.");
    } catch (e) { if (version === generation.current) { setSuggestions([]); setMessage((e as Error).message); } }
    finally { if (version === generation.current) setLoading(false); }
  };
  const select = async (s: PlaceSuggestion) => {
    clearTimeout(timer.current); const version = ++generation.current;
    setOpen(false); setSuggestions([]); setLoading(true);
    try {
      session.current ??= crypto.randomUUID();
      const place = await invoke({ action: "details", placeId: s.placeId, sessionToken: session.current });
      if (version !== generation.current) return;
      onChange(s.text); onSelect?.({ ...place, description: s.text }); setMessage("");
    } catch (e) { if (version === generation.current) setMessage((e as Error).message); }
    finally { if (version === generation.current) { session.current = null; setLoading(false); } }
  };
  return <div ref={container} className="relative">
    {icon}
    <Input value={value} aria-label={placeholder} role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
      onChange={(e) => { const v = e.target.value; onChange(v); clearTimeout(timer.current); const n = ++generation.current; setSuggestions([]); setMessage(""); setLoading(false); setActive(-1); if (v.trim().length >= 2) timer.current = setTimeout(() => search(v, "autocomplete", n), 300); else setOpen(false); }}
      onFocus={() => suggestions.length && setOpen(true)}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); if (open && suggestions.length && ["ArrowDown","ArrowUp"].includes(e.key)) { e.preventDefault(); setActive((n) => (n + (e.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length); } if (e.key === "Enter" && open && active >= 0) { e.preventDefault(); select(suggestions[active]); } }}
      placeholder={placeholder} className={`h-12 rounded-xl ${icon ? "pl-10" : ""}`} />
    {open && suggestions.length > 0 && <div id={listId} role="listbox" aria-label="Place suggestions" className="absolute z-50 mt-1 w-full rounded-xl border border-border bg-popover shadow-lg overflow-hidden">
      {suggestions.map((s,i) => <button id={`${listId}-${i}`} role="option" aria-selected={i === active} key={s.placeId} type="button" onClick={() => select(s)} className={`w-full text-left px-4 py-3 hover:bg-muted border-b border-border/50 ${i === active ? "bg-muted" : ""}`}>{s.text}</button>)}
      <p className="px-4 py-2 text-xs text-muted-foreground">Powered by Google</p>
    </div>}
    {loading && <p role="status" className="text-xs text-muted-foreground mt-2">Searching places…</p>}
    {message && <p role="alert" className="text-sm text-destructive mt-2">{message}</p>}
    {message.startsWith("No places") && <Button variant="outline" size="sm" type="button" onClick={() => search(value, "search", ++generation.current)}>Search</Button>}
  </div>;
};
export default PlaceAutocomplete;
