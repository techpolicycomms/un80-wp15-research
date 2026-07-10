/* UN80 / TAP synthesis dossier — renders data/tap-synthesis.json into 8 sections.
   Static, no dependencies. Cite-status drives the evidence register. */

const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const CITE_LABEL = { safe: "Safe to cite", caveat: "Cite with caveat", "do-not-cite": "Do not cite yet" };

function showError(msg) {
  const box = $("#app-error");
  box.hidden = false;
  box.textContent = msg;
}

async function loadJson(path) {
  const r = await fetch(path, { cache: "no-store" });
  if (!r.ok) throw new Error(`${path} → HTTP ${r.status}`);
  return r.json();
}

async function loadLedger(path) {
  try {
    const r = await fetch(path, { cache: "no-store" });
    if (!r.ok) return new Map();
    const lines = (await r.text()).split("\n").filter((l) => l.trim());
    return new Map(lines.map((l) => JSON.parse(l)).map((c) => [c.claimId, c]));
  } catch {
    return new Map();
  }
}

function chip(status) {
  const c = el("span", `chip chip-${status}`);
  c.append(el("i"), document.createTextNode(CITE_LABEL[status] || status));
  return c;
}

/* ---- Section renderers ---- */

function renderLead(d) {
  $("#status-line").textContent = d.status || "Working synthesis.";
  $("#lead-statement").textContent = d.leadAnswer?.statement || "";
  const ul = $("#lead-points");
  (d.leadAnswer?.points || []).forEach((p) => ul.append(el("li", null, p)));
}

function renderSplit(barEl, legendEl, items) {
  const total = items.reduce((a, x) => a + (x.value || 0), 0) || 1;
  items.forEach((x, i) => {
    const seg = el("div", `split-seg s${i}`);
    seg.style.flexGrow = x.value || 0.001;
    seg.title = `${x.label}: ${x.value}`;
    barEl.append(seg);

    const li = el("li");
    const pct = Math.round((100 * (x.value || 0)) / total);
    li.append(el("span", `sw s${i}`));
    li.append(el("span", "lg-label", x.label));
    li.append(el("span", "lg-val", `${x.value} · ${pct}%`));
    if (x.note) li.append(el("span", "lg-note", x.note));
    legendEl.append(li);
  });
}

function renderStatus(d) {
  const j = d.innovationJobs || {};
  $("#jobs-total").textContent = j.total ?? "114";
  $("#jobs-takeaway").textContent = j.takeaway || "";
  if (j.bySource) renderSplit($("#bar-source"), $("#legend-source"), j.bySource);
  if (j.byRole) renderSplit($("#bar-role"), $("#legend-role"), j.byRole);

  const tags = $("#job-families");
  (j.jobFamilies || d.previousWork?.jobFamilies || []).forEach((f) => tags.append(el("span", "tag", f)));

  const pending = $("#jobs-pending");
  if (j.pending) pending.textContent = j.pending;
  else pending.hidden = true;

  if (j.collected) renderCollectedJobs(j.collected);
}

function renderDist(listEl, items, max) {
  items.forEach((x) => {
    const li = el("li");
    li.append(el("span", "dl-label", x.label));
    const track = el("span", "dl-track");
    const fill = el("span", "dl-fill");
    fill.style.width = `${Math.round((100 * x.value) / (max || 1))}%`;
    track.append(fill);
    li.append(track, el("span", "dl-val", String(x.value)));
    listEl.append(li);
  });
}

function renderCollectedJobs(c) {
  const box = $("#jobs-collected");
  box.hidden = false;
  $("#jobs-pending").hidden = true; // collected layer supersedes the placeholder

  $("#collected-count").textContent = c.total;
  $("#collected-method").textContent = c.meta?.methodology || "";

  const agency = (c.byAgency || []).slice(0, 8);
  const family = (c.byFamily || []).slice(0, 8);
  renderDist($("#dist-agency"), agency, Math.max(...agency.map((x) => x.value), 1));
  renderDist($("#dist-family"), family, Math.max(...family.map((x) => x.value), 1));

  $("#records-n").textContent = (c.records || []).length;
  const rl = $("#record-list");
  (c.records || []).forEach((r) => {
    const li = el("li");
    const main = el("div", "rl-main");
    main.append(el("span", "rl-agency", `${r.agency} · `));
    if (r.sourceUrl) {
      const a = el("a", null, r.title);
      a.href = r.sourceUrl;
      a.target = "_blank";
      a.rel = "noopener";
      main.append(a);
    } else {
      main.append(document.createTextNode(r.title));
    }
    const meta = [r.grade, r.location, r.family].filter(Boolean).join(" · ");
    li.append(main, el("div", "rl-meta", meta));
    rl.append(li);
  });

  const caveat = $("#collected-caveat");
  caveat.textContent = (c.meta?.caveats || []).join("  ·  ") + (c.meta?.fullPull ? `  ·  ${c.meta.fullPull}` : "");
}

function renderNewFiles(d) {
  const ul = $("#file-list");
  ul.replaceChildren();
  (d.newFiles || []).forEach((f) => ul.append(el("li", null, f)));
  const latest = d.provenance?.latestDataDate;
  const built = d.provenance?.dashboardBuiltAt?.slice(0, 10) ?? d.provenance?.generatedAt?.slice(0, 10);
  const lede = $("#new-files-lede");
  if (lede) {
    lede.textContent = latest
      ? `Source provenance refreshed through ${latest} (dashboard built ${built}).`
      : `Source provenance refreshed ${built}.`;
  }
}

function renderResearch(d, ledger) {
  const list = $("#rq-list");
  const counts = { all: 0, safe: 0, caveat: 0, "do-not-cite": 0 };

  (d.rq || []).forEach((q) => {
    counts.all += 1;
    counts[q.citeStatus] = (counts[q.citeStatus] || 0) + 1;

    const li = el("li", "rq");
    li.dataset.status = q.citeStatus;

    const head = el("button", "rq-head");
    head.setAttribute("aria-expanded", "false");
    head.append(el("span", "rq-id", q.id), el("span", "rq-q", q.question), chip(q.citeStatus));

    const body = el("div", "rq-body");
    body.hidden = true;
    body.append(el("p", "rq-answer", q.answer));

    const meta = el("div", "rq-meta");
    const claim = ledger.get((q.claims || [])[0]);
    if (claim) {
      const cl = el("div", "rq-claim");
      cl.append(el("b", null, "Audited claim: "), document.createTextNode(claim.text));
      if (claim.geminiConfidence != null) {
        cl.append(el("span", "conf", `  ·  Gemini confidence ${Math.round(claim.geminiConfidence * 100)}%`));
      }
      meta.append(cl);
    }
    if ((q.evidence || []).length) {
      const ev = el("div", "rq-evidence");
      q.evidence.forEach((e) => ev.append(el("span", "ev", e)));
      meta.append(ev);
    }
    const cronFeed = (d.rqCronFeed || {})[q.id] || [];
    if (cronFeed.length) {
      const cr = el("div", "rq-cron");
      cr.append(el("b", null, "Fed by: "));
      cronFeed.forEach((job) => {
        cr.append(
          el(
            "span",
            `ev cron-${job.enabled ? "on" : "off"}`,
            `${job.name} (${job.schedule})`
          )
        );
      });
      meta.append(cr);
    }
    body.append(meta);

    head.addEventListener("click", () => {
      const open = body.hidden;
      body.hidden = !open;
      head.setAttribute("aria-expanded", String(open));
    });

    li.append(head, body);
    list.append(li);
  });

  // Ledger bar proportions + filter counts
  $("#seg-safe").style.flexGrow = counts.safe || 0.001;
  $("#seg-caveat").style.flexGrow = counts.caveat || 0.001;
  $("#seg-dnc").style.flexGrow = counts["do-not-cite"] || 0.001;
  $("#ct-all").textContent = counts.all;
  $("#ct-safe").textContent = counts.safe;
  $("#ct-caveat").textContent = counts.caveat;
  $("#ct-dnc").textContent = counts["do-not-cite"];

  document.querySelectorAll(".filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((b) => b.classList.remove("is-on"));
      btn.classList.add("is-on");
      const f = btn.dataset.filter;
      document.querySelectorAll(".rq").forEach((rq) => {
        rq.hidden = f !== "all" && rq.dataset.status !== f;
      });
    });
  });
}

function renderEvidence(d) {
  const strong = $("#eq-strong");
  const caveat = $("#eq-caveat");
  (d.evidenceQuality?.strongNow || []).forEach((x) => strong.append(el("li", null, x)));
  (d.evidenceQuality?.useWithCaveats || []).forEach((x) => caveat.append(el("li", null, x)));
}

function renderAgents(d) {
  const flow = $("#agent-flow");
  flow.replaceChildren();
  (d.agentLoop?.agents || []).forEach((a) => {
    const li = el("li", "agent");
    const txt = el("div");
    txt.append(el("div", "agent-name", a.name), el("div", "agent-does", a.does));
    li.append(txt);
    flow.append(li);
  });
  const note = $("#cron-note");
  if (note) note.textContent = d.agentLoop?.researchCadenceNote || "";
  const cad = $("#cadence");
  cad.replaceChildren();
  (d.agentLoop?.cadence || []).forEach((c) => {
    const box = el("div", `cad${c.enabled === false ? " cad-off" : ""}`);
    box.append(el("div", "cad-day", c.day), el("div", "cad-task", c.task));
    if (c.tap_rq_ids?.length) {
      box.append(el("div", "cad-rq", `RQ: ${c.tap_rq_ids.join(", ")}`));
    }
    cad.append(box);
  });
}

function renderSources(d) {
  const grid = $("#source-grid");
  (d.sources || []).forEach((s) => {
    const card = el("div", "source");
    card.append(el("div", "source-name", s.name), el("div", "source-use", s.useFor));
    if (s.url) {
      const a = el("a", "source-link", s.url);
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener";
      card.append(a);
    }
    grid.append(card);
  });
}

function renderActions(d) {
  const ul = $("#action-list");
  (d.nextActions || []).forEach((a) => ul.append(el("li", null, a)));
}

function renderProvenance(d) {
  const p = d.provenance || {};
  const body = $("#prov-body");
  const stages = p.stages || {};
  const models = p.models || {};
  const order = ["claude", "deepseek", "gemini"];
  order.forEach((k) => {
    const st = stages[k] || "skipped";
    const pill = el("div", "prov-pill");
    pill.append(
      document.createTextNode(`${models[k] || k}`),
      el("span", `st st-${st}`, st)
    );
    body.append(pill);
  });
  if (p.generatedAt) {
    const when = el("div", "prov-pill");
    when.append(document.createTextNode("dashboard built"), el("span", "st", p.dashboardBuiltAt?.slice(0, 16).replace("T", " ") || p.generatedAt.slice(0, 16).replace("T", " ")));
    body.append(when);
  }
  if (p.latestDataDate) {
    const dataWhen = el("div", "prov-pill");
    dataWhen.append(document.createTextNode("data through"), el("span", "st", p.latestDataDate));
    body.append(dataWhen);
  }
  if (p.synthesisOrchestratedAt) {
    const orch = el("div", "prov-pill");
    orch.append(document.createTextNode("orchestrator"), el("span", "st", p.synthesisOrchestratedAt.slice(0, 16).replace("T", " ")));
    body.append(orch);
  }
  if (p.dataRefreshNote) {
    const note = el("p", "prov-note", p.dataRefreshNote);
    body.append(note);
  }
  // Rail status line
  const ran = (p.stages && Object.entries(p.stages).filter(([, v]) => v === "live").map(([k]) => k)) || [];
  const latest = p.latestDataDate || p.dashboardBuiltAt?.slice(0, 10) || p.generatedAt?.slice(0, 10);
  $("#rail-status").textContent = ran.length
    ? `Live: ${ran.join(", ")} · data ${latest ?? "—"}`
    : `Data ${latest ?? "—"} · curated baseline`;
}

/* ---- Scroll-spy for the rail ---- */
function initScrollSpy() {
  const links = [...document.querySelectorAll(".rail-nav a")];
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((l) => l.classList.remove("is-active"));
          map.get(e.target.id)?.classList.add("is-active");
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("main .section").forEach((s) => obs.observe(s));
}

/* ---- Boot ---- */
async function main() {
  let data;
  try {
    data = await loadJson("tap-synthesis.json");
  } catch (e) {
    showError(
      `Could not load the synthesis data (${e.message}). Run "npm run orchestrate" then "npm run build:dashboard".`
    );
    return;
  }
  const ledger = await loadLedger("claim-ledger.jsonl");

  renderLead(data);
  renderStatus(data);
  renderNewFiles(data);
  renderResearch(data, ledger);
  renderEvidence(data);
  renderAgents(data);
  renderSources(data);
  renderActions(data);
  renderProvenance(data);
  initScrollSpy();
}

main();
