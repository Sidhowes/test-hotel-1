import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { ChevronDown, Plus, Trash2, UserPlus, Mail } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/providers")({
  component: ProvidersAdmin,
  head: () => ({ meta: [{ title: "Providers — Admin" }] }),
});

type Team = {
  id: string;
  name: string;
  description: string | null;
  leader_user_id: string | null;
};
type Category = { id: string; name: string; parent_id: string | null; sort_order: number };
type Treatment = { id: string; name: string; category_id: string | null; duration_minutes: number };
type Provider = {
  id: string;
  team_id: string | null;
  user_id: string | null;
  full_name: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  active: boolean;
  provider_code: string | null;
  gender: string | null;
  employment_status: string | null;
};
type Availability = {
  id: string;
  provider_id: string;
  weekday: number | null;
  specific_date: string | null;
  start_time: string;
  end_time: string;
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ProvidersAdmin() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [teamCats, setTeamCats] = useState<{ team_id: string; category_id: string }[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [provServices, setProvServices] = useState<
    { provider_id: string; treatment_id: string; commission: number }[]
  >([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const [t, c, tr, tc, pv, ps, av] = await Promise.all([
        supabase.from("teams").select("id, name, description, leader_user_id").order("name"),
        supabase.from("service_categories").select("id, name, parent_id, sort_order").order("sort_order"),
        supabase.from("treatments").select("id, name, category_id, duration_minutes").eq("active", true).order("name"),
        supabase.from("team_service_categories").select("team_id, category_id"),
        supabase.from("providers").select("*").order("full_name"),
        supabase.from("provider_services").select("provider_id, service_id, commission, allowed"),
        supabase.from("provider_availability").select("*"),
      ]);
      setTeams((t.data ?? []) as Team[]);
      setCategories((c.data ?? []) as Category[]);
      setTreatments((tr.data ?? []) as Treatment[]);
      setTeamCats((tc.data ?? []) as any);
      setProviders((pv.data ?? []) as Provider[]);
      setProvServices(
        ((ps.data ?? []) as any[])
          .filter((r) => r.allowed !== false)
          .map((r) => ({
            provider_id: r.provider_id,
            treatment_id: r.service_id,
            commission: Number(r.commission ?? 0),
          })),
      );
      setAvailability(
        ((av.data ?? []) as any[]).map((r) => ({
          id: r.id,
          provider_id: r.provider_id,
          weekday: r.weekday,
          specific_date: r.specific_date ?? null,
          start_time: r.start_time,
          end_time: r.end_time,
        })),
      );
      if (!selectedTeamId && (t.data ?? []).length > 0) {
        setSelectedTeamId((t.data as any)[0].id);
      }
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to load");
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createTeam = async () => {
    const name = window.prompt("Team name?");
    if (!name) return;
    const { data, error } = await supabase.from("teams").insert({ name }).select().single();
    if (error) return toast.error(error.message);
    toast.success("Team created");
    setSelectedTeamId((data as any).id);
    void refresh();
  };

  const selectedTeam = teams.find((t) => t.id === selectedTeamId) ?? null;

  return (
    <div className="p-6 lg:p-12">
      <header className="flex items-end justify-between gap-4">
        <div>
          <p className="tracking-luxe text-[10px] text-muted-foreground">Teams & providers</p>
          <h1 className="mt-2 font-display text-4xl">Providers</h1>
        </div>
        <button
          onClick={createTeam}
          className="tracking-luxe inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-[10px] text-background"
        >
          <Plus className="h-3 w-3" /> New team
        </button>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="rounded border border-border bg-background p-4">
          <p className="tracking-luxe text-[10px] text-muted-foreground">Teams</p>
          <ul className="mt-3 space-y-1">
            {teams.length === 0 && (
              <li className="text-xs text-muted-foreground">No teams yet.</li>
            )}
            {teams.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => setSelectedTeamId(t.id)}
                  className={`w-full rounded px-3 py-2 text-left text-sm transition ${
                    selectedTeamId === t.id
                      ? "bg-foreground text-background"
                      : "hover:bg-secondary/60"
                  }`}
                >
                  {t.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {providers.filter((p) => p.team_id === t.id).length}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {selectedTeam ? (
            <TeamPanel
              team={selectedTeam}
              categories={categories}
              treatments={treatments}
              teamCats={teamCats
                .filter((tc) => tc.team_id === selectedTeam.id)
                .map((tc) => tc.category_id)}
              providers={providers.filter((p) => p.team_id === selectedTeam.id)}
              provServices={provServices}
              availability={availability}
              onChanged={refresh}
            />
          ) : (
            <div className="rounded border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              Create a team to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TeamPanel({
  team,
  categories,
  treatments,
  teamCats,
  providers,
  provServices,
  availability,
  onChanged,
}: {
  team: Team;
  categories: Category[];
  treatments: Treatment[];
  teamCats: string[];
  providers: Provider[];
  provServices: { provider_id: string; treatment_id: string; commission: number }[];
  availability: Availability[];
  onChanged: () => void;
}) {
  const [name, setName] = useState(team.name);
  const [description, setDescription] = useState(team.description ?? "");
  const [leaderProviderId, setLeaderProviderId] = useState<string>("");

  useEffect(() => {
    setName(team.name);
    setDescription(team.description ?? "");
  }, [team.id, team.name, team.description]);

  useEffect(() => {
    const linked = providers.find(
      (p) => p.user_id && p.user_id === team.leader_user_id,
    );
    setLeaderProviderId(linked?.id ?? "");
  }, [team.id, team.leader_user_id, providers]);

  const saveTeam = async () => {
    const { error } = await supabase
      .from("teams")
      .update({ name, description })
      .eq("id", team.id);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    onChanged();
  };

  const deleteTeam = async () => {
    if (!confirm(`Delete team "${team.name}"? Providers will be unlinked.`)) return;
    const { error } = await supabase.from("teams").delete().eq("id", team.id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    onChanged();
  };

  const toggleCategory = async (categoryId: string, on: boolean) => {
    if (on) {
      const { error } = await supabase
        .from("team_service_categories")
        .insert({ team_id: team.id, category_id: categoryId });
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase
        .from("team_service_categories")
        .delete()
        .eq("team_id", team.id)
        .eq("category_id", categoryId);
      if (error) return toast.error(error.message);
    }
    onChanged();
  };

  const addProvider = async () => {
    const fullName = window.prompt("Provider full name?");
    if (!fullName) return;
    const { error } = await supabase
      .from("providers")
      .insert({ team_id: team.id, full_name: fullName });
    if (error) return toast.error(error.message);
    toast.success("Provider added");
    onChanged();
  };

  const parents = categories.filter((c) => !c.parent_id);
  const childrenOf = (pid: string) => categories.filter((c) => c.parent_id === pid);
  const teamCatSet = new Set(teamCats);
  const expandedCatIds = useMemo(() => {
    const all = new Set<string>(teamCats);
    teamCats.forEach((cid) => childrenOf(cid).forEach((ch) => all.add(ch.id)));
    return all;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamCats, categories]);
  const teamTreatments = treatments.filter(
    (t) => t.category_id && expandedCatIds.has(t.category_id),
  );

  return (
    <div className="space-y-6">
      <section className="rounded border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl">Team details</p>
          <button
            onClick={deleteTeam}
            className="text-xs text-destructive hover:underline"
          >
            Delete team
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="tracking-luxe text-[10px] text-muted-foreground">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm">
            <span className="tracking-luxe text-[10px] text-muted-foreground">Description</span>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
        </div>
        <button
          onClick={saveTeam}
          className="tracking-luxe mt-4 rounded-full bg-foreground px-5 py-2 text-[10px] text-background"
        >
          Save
        </button>

        <div className="mt-6 border-t border-border pt-4">
          <p className="tracking-luxe text-[10px] text-muted-foreground">Team leader</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Pick a provider in this team. They can manage the team and approve leave.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={leaderProviderId}
              onChange={async (e) => {
                const providerId = e.target.value || "";
                setLeaderProviderId(providerId);
                const provider = providers.find((p) => p.id === providerId);
                const leaderUserId = provider?.user_id ?? null;
                const { error } = await supabase
                  .from("teams")
                  .update({ leader_user_id: leaderUserId })
                  .eq("id", team.id);
                if (error) return toast.error(error.message);
                toast.success(leaderUserId ? "Team leader set" : "Cleared");
                onChanged();
              }}
              className="rounded border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">— No leader —</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                  {p.email ? ` · ${p.email}` : ""}
                  {!p.user_id ? " (unlinked)" : ""}
                </option>
              ))}
            </select>
            {providers.length === 0 && (
              <span className="text-xs text-muted-foreground">
                Add a provider to this team first.
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="rounded border border-border bg-background p-6">
        <p className="font-display text-xl">Owned categories</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick the service categories this team is responsible for.
        </p>
        <div className="mt-4 space-y-3">
          {parents.length === 0 && (
            <p className="text-xs text-muted-foreground">
              No service categories yet. Create some in Services first.
            </p>
          )}
          {parents.map((p) => (
            <div key={p.id} className="rounded border border-border p-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={teamCatSet.has(p.id)}
                  onChange={(e) => toggleCategory(p.id, e.target.checked)}
                />
                {p.name}
              </label>
              {childrenOf(p.id).length > 0 && (
                <div className="ml-6 mt-2 flex flex-wrap gap-3">
                  {childrenOf(p.id).map((ch) => (
                    <label key={ch.id} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={teamCatSet.has(ch.id)}
                        onChange={(e) => toggleCategory(ch.id, e.target.checked)}
                      />
                      {ch.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded border border-border bg-background p-6">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl">Providers</p>
          <button
            onClick={addProvider}
            className="tracking-luxe inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
          >
            <UserPlus className="h-3 w-3" /> Add provider
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {providers.length === 0 && (
            <p className="text-xs text-muted-foreground">No providers in this team yet.</p>
          )}
          {providers.map((pv) => {
            const providerServiceRows = provServices.filter((s) => s.provider_id === pv.id);
            const providerTreatmentIds = new Set(providerServiceRows.map((s) => s.treatment_id));
            const teamTreatmentIds = new Set(teamTreatments.map((t) => t.id));
            const visibleTreatments = [
              ...teamTreatments,
              ...treatments.filter(
                (t) => providerTreatmentIds.has(t.id) && !teamTreatmentIds.has(t.id),
              ),
            ];
            const isLeader = !!(pv.user_id && pv.user_id === team.leader_user_id);
            return (
              <ProviderRow
                key={pv.id}
                provider={pv}
                isLeader={isLeader}
                teamTreatments={visibleTreatments}
                providerServiceRows={providerServiceRows}
                availability={availability.filter((a) => a.provider_id === pv.id)}
                onChanged={onChanged}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ProviderRow({
  provider,
  isLeader,
  teamTreatments,
  providerServiceRows,
  availability,
  onChanged,
}: {
  provider: Provider;
  isLeader: boolean;
  teamTreatments: Treatment[];
  providerServiceRows: { provider_id: string; treatment_id: string; commission: number }[];
  availability: Availability[];
  onChanged: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(provider.full_name);
  const [email, setEmail] = useState(provider.email ?? "");
  const [phone, setPhone] = useState(provider.phone ?? "");
  const [title, setTitle] = useState(provider.title ?? "");
  const [active, setActive] = useState(provider.active);
  const [providerCode, setProviderCode] = useState(provider.provider_code ?? "");
  const [gender, setGender] = useState(provider.gender ?? "");
  const [employmentStatus, setEmploymentStatus] = useState(
    provider.employment_status ?? "active",
  );

  const allowedMap = new Map(providerServiceRows.map((r) => [r.treatment_id, r.commission]));
  const allowedSet = new Set(providerServiceRows.map((r) => r.treatment_id));
  const [commissionDraft, setCommissionDraft] = useState<Record<string, string>>({});

  const save = async () => {
    const { error } = await supabase
      .from("providers")
      .update({
        full_name: name,
        email: email || null,
        phone: phone || null,
        title: title || null,
        active,
        provider_code: providerCode.trim() || null,
        gender: gender || null,
        employment_status: employmentStatus,
      } as any)
      .eq("id", provider.id);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    onChanged();
  };

  const remove = async () => {
    if (!confirm(`Remove ${provider.full_name}?`)) return;
    const { error } = await supabase.from("providers").delete().eq("id", provider.id);
    if (error) return toast.error(error.message);
    toast.success("Removed");
    onChanged();
  };

  const toggleService = async (treatmentId: string, on: boolean) => {
    if (on) {
      const { error } = await supabase.from("provider_services").upsert(
        {
          provider_id: provider.id,
          service_id: treatmentId,
          allowed: true,
          commission: 0,
        } as any,
        { onConflict: "provider_id,service_id" },
      );
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase
        .from("provider_services")
        .delete()
        .eq("provider_id", provider.id)
        .eq("service_id", treatmentId);
      if (error) return toast.error(error.message);
    }
    onChanged();
  };

  const saveCommission = async (treatmentId: string, value: string) => {
    const num = Math.max(0, Number(value));
    if (!Number.isFinite(num)) return toast.error("Invalid amount");
    const { error } = await supabase.from("provider_services").upsert(
      {
        provider_id: provider.id,
        service_id: treatmentId,
        allowed: true,
        commission: num,
      } as any,
      { onConflict: "provider_id,service_id" },
    );
    if (error) return toast.error(error.message);
    setCommissionDraft((d) => {
      const n = { ...d };
      delete n[treatmentId];
      return n;
    });
    onChanged();
  };

  const invite = async () => {
    if (!email) return toast.error("Add an email first");
    const { error } = await supabase
      .from("staff_invites")
      .upsert(
        { email, full_name: name, role: "provider" } as any,
        { onConflict: "email" },
      );
    if (error) return toast.error(error.message);
    toast.success(`Invite ready for ${email}.`);
  };

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded border border-border">
      <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-3 text-left">
        <div>
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
            {provider.full_name || "Unnamed"}
            {isLeader && (
              <span className="tracking-luxe rounded-full bg-foreground px-2 py-0.5 text-[9px] text-background">
                Team leader
              </span>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            {provider.email ?? "no email"} · {allowedSet.size} services ·{" "}
            {availability.length} availability rule(s)
            {!provider.active && " · inactive"}
            {provider.user_id && " · linked"}
          </p>
        </div>
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-6 border-t border-border bg-secondary/20 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name" value={name} onChange={setName} />
          <Field label="Title" value={title} onChange={setTitle} />
          <Field label="Email" value={email} onChange={setEmail} />
          <Field label="Phone" value={phone} onChange={setPhone} />
          <Field label="Provider code" value={providerCode} onChange={setProviderCode} placeholder="e.g. THP-001" />
          <label className="text-sm">
            <span className="tracking-luxe text-[10px] text-muted-foreground">Gender</span>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">— Not specified —</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="tracking-luxe text-[10px] text-muted-foreground">Employment status</span>
            <select
              value={employmentStatus}
              onChange={(e) => setEmploymentStatus(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="full_time">Full time</option>
              <option value="part_time">Part time</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />{" "}
            Active
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={save}
            className="tracking-luxe rounded-full bg-foreground px-4 py-2 text-[10px] text-background"
          >
            Save
          </button>
          <button
            onClick={invite}
            className="tracking-luxe inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-[10px]"
          >
            <Mail className="h-3 w-3" /> Invite to portal
          </button>
          <button
            onClick={remove}
            className="tracking-luxe inline-flex items-center gap-2 rounded-full border border-destructive px-4 py-2 text-[10px] text-destructive"
          >
            <Trash2 className="h-3 w-3" /> Remove
          </button>
        </div>

        <div>
          <p className="tracking-luxe text-[10px] text-muted-foreground">Allowed services</p>
          {teamTreatments.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Pick categories for this team first.
            </p>
          ) : (
            <div className="mt-2 grid gap-1 sm:grid-cols-2">
              {teamTreatments.map((t) => {
                const checked = allowedSet.has(t.id);
                const stored = allowedMap.get(t.id) ?? 0;
                const draft = commissionDraft[t.id];
                const display = draft !== undefined ? draft : stored.toFixed(2);
                return (
                  <div key={t.id} className="flex items-center gap-2 text-sm">
                    <label className="flex flex-1 items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => toggleService(t.id, e.target.checked)}
                      />
                      <span className="truncate">{t.name}</span>
                    </label>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-muted-foreground">$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        disabled={!checked}
                        value={display}
                        onChange={(e) =>
                          setCommissionDraft((d) => ({ ...d, [t.id]: e.target.value }))
                        }
                        onBlur={(e) => {
                          if (!checked || draft === undefined) return;
                          if (Number(e.target.value) === stored) {
                            setCommissionDraft((d) => {
                              const n = { ...d };
                              delete n[t.id];
                              return n;
                            });
                            return;
                          }
                          void saveCommission(t.id, e.target.value);
                        }}
                        className="w-20 rounded border border-border bg-background px-2 py-1 text-xs disabled:opacity-50"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <ProviderAvailability provider={provider} rows={availability} onChanged={onChanged} />
      </CollapsibleContent>
    </Collapsible>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="text-sm">
      <span className="tracking-luxe text-[10px] text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm"
      />
    </label>
  );
}

function ProviderAvailability({
  provider,
  rows,
  onChanged,
}: {
  provider: Provider;
  rows: Availability[];
  onChanged: () => void;
}) {
  const [day, setDay] = useState<number>(1);
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");

  const add = async () => {
    const { error } = await supabase.from("provider_availability").insert({
      provider_id: provider.id,
      weekday: day,
      start_time: start,
      end_time: end,
    } as any);
    if (error) return toast.error(error.message);
    onChanged();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("provider_availability").delete().eq("id", id);
    if (error) return toast.error(error.message);
    onChanged();
  };

  return (
    <div>
      <p className="tracking-luxe text-[10px] text-muted-foreground">Weekly availability</p>
      <p className="text-xs text-muted-foreground">
        Bookable slots overlap with a service's own availability.
      </p>
      <div className="mt-2 flex flex-wrap items-end gap-2">
        <label className="text-xs">
          Day
          <select
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            className="ml-2 rounded border border-border bg-background px-2 py-1"
          >
            {DAYS.map((d, i) => (
              <option key={i} value={i}>
                {d}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs">
          Start
          <input
            type="time"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="ml-2 rounded border border-border bg-background px-2 py-1"
          />
        </label>
        <label className="text-xs">
          End
          <input
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="ml-2 rounded border border-border bg-background px-2 py-1"
          />
        </label>
        <button
          onClick={add}
          className="tracking-luxe rounded-full bg-foreground px-4 py-1.5 text-[10px] text-background"
        >
          Add
        </button>
      </div>
      <ul className="mt-3 space-y-1">
        {rows.length === 0 && (
          <li className="text-xs text-muted-foreground">No availability set.</li>
        )}
        {rows.map((r) => (
          <li
            key={r.id}
            className="flex items-center justify-between rounded border border-border bg-background px-3 py-1.5 text-sm"
          >
            <span>
              {r.weekday !== null ? DAYS[r.weekday] : r.specific_date} ·{" "}
              {r.start_time?.slice(0, 5)} – {r.end_time?.slice(0, 5)}
            </span>
            <button
              onClick={() => remove(r.id)}
              className="text-xs text-destructive"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
