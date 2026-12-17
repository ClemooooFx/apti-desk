const VIEWS = [
  ["desk", "Desk"],
  ["schemes", "Schemes"],
  ["evidence", "Evidence"],
  ["numbers", "Numbers"],
  ["sponsors", "Sponsors"],
  ["library", "Library"],
  ["plan", "Plan"]
];

const COHORT = {
  C1: "Funded defined benefit",
  C2: "Funded defined contribution",
  C3: "Statutory social security",
  C4: "Voluntary and personal",
  "–": "Not assigned"
};

const SCHEME_STATUS = ["Queue", "Reading", "Letter drafted", "Sent", "Parked"];
const SPONSOR_STATUS = ["Not approached", "Drafting", "Sent", "In conversation", "Signed", "Not a fit"];
const TASK_STATUS = ["Open", "Doing", "Done"];
const KEY = "apti-desk-v1";

const data = {};
const ui = { q: "", country: "All", cohort: "All", stage: "All", role: "All", open: null };

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || blankState();
  } catch (err) {
    return blankState();
  }
}

function blankState() {
  return {
    schemeStatus: {},
    schemeNote: {},
    sponsorStatus: {},
    sponsorNote: {},
    taskStatus: {},
    customSponsors: [],
    customTasks: []
  };
}

let state = loadState();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function view() {
  const name = location.hash.replace("#", "");
  return VIEWS.some(([id]) => id === name) ? name : "desk";
}

function targetFor(country) {
  return country === "Kenya" || country === "South Africa" ? 10 : 5;
}

function countries() {
  const seen = [];
  data.schemes.forEach((row) => {
    if (!seen.includes(row.country)) seen.push(row.country);
  });
  return seen;
}

function sponsors() {
  return data.sponsors.concat(state.customSponsors || []).slice().sort((a, b) => a.order - b.order);
}

function tasks() {
  return data.plan.concat(state.customTasks || []);
}

function count(list, pred) {
  return list.filter(pred).length;
}

function shell(body) {
  const current = view();
  return `
    <div class="app">
      <aside class="rail">
        <a class="mark" href="#desk">
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="8" fill="#1EBA15"/>
            <path d="M6 24c4-9 6-9 12 0s8 9 12 0" fill="none" stroke="#0F3758" stroke-width="2.2"/>
          </svg>
          <span>
            <strong>APTI</strong>
            <span>Research desk</span>
          </span>
        </a>
        <nav>
          ${VIEWS.map(([id, label]) => `<a href="#${id}" ${current === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
        </nav>
        <div class="rail-note">
          <p>Notes you type here stay in this browser. Export them before you change machines.</p>
          <div class="rail-actions">
            <button type="button" data-action="export">Export notes</button>
            <label class="file-btn">Import<input id="import-file" type="file" accept="application/json" hidden></label>
          </div>
        </div>
      </aside>
      <main class="main">${body}</main>
    </div>
    ${ui.open ? drawer(data.schemes.find((row) => row.n === ui.open)) : ""}
  `;
}

function pageDesk() {
  const rows = data.schemes;
  const named = count(rows, (row) => row.stage !== "Needs a name");
  const stages = ["Read the report", "Not yet checked", "Press only", "Needs a name"];
  return `
    <p class="kicker">Africa Pension Trust Index</p>
    <h1>One desk for the index and the research around it.</h1>
    <p class="lede">Eighty-five seats, fifteen countries, five pillars. This page is the working view: who is in the universe, which documents belong to which pillar, which numbers can be read out of those documents, and who to approach to put a name on the report. It does not score anyone.</p>
    <section class="stats">
      ${stat(rows.length, "Seats in the universe")}
      ${stat(named, "Schemes named")}
      ${stat(count(rows, (row) => row.pilot === "Yes"), "Pass the pilot audit rule")}
      ${stat(count(rows, (row) => row.watch), "Watch marks for methods")}
    </section>
    <div class="grid-2">
      <section class="card">
        <h2>Where the public read stands</h2>
        <p>A scheme moves forward when its report has been read, not when a letter has been sent.</p>
        <div class="bars" style="margin-top:16px">
          ${stages.map((stage) => {
            const n = count(rows, (row) => row.stage === stage);
            return `<div class="bar-row"><span>${esc(stage)}</span><div class="track"><i style="width:${Math.round(100 * n / rows.length)}%"></i></div><b>${n}</b></div>`;
          }).join("")}
        </div>
      </section>
      <section class="card">
        <h2>The release rule</h2>
        <ul class="rules">
          <li>Edition one does not publish one pan-African league table.</li>
          <li>A rank is only inside a cohort of 10 or more schemes, from 3 or more countries.</li>
          <li>That happens in March 2028, and only if evidence coverage is at least 90 percent overall and 80 percent in each pillar.</li>
          <li>ESGM writes the index. Finnet Nexus convenes the forum and does not score.</li>
        </ul>
      </section>
    </div>
    <div class="section-head">
      <h2>The five pillars</h2>
      <p>Weights are the ones in the current standard. A missing document scores zero and stays in the denominator.</p>
    </div>
    <div class="weights">
      ${data.pillars.map((pillar) => `<article class="weight"><b>${pillar.weight}%</b><span>${esc(pillar.name)}</span><br>${esc(pillar.codes)}</article>`).join("")}
    </div>
    <div class="section-head">
      <h2>Coverage by country</h2>
      <p>Kenya and South Africa hold ten seats. Every other country holds five.</p>
    </div>
    ${countryTable()}
  `;
}

function stat(value, label) {
  return `<article class="stat"><b>${value}</b><span>${esc(label)}</span></article>`;
}

function countryTable() {
  const body = countries().map((country) => {
    const rows = data.schemes.filter((row) => row.country === country);
    const named = count(rows, (row) => row.stage !== "Needs a name");
    const target = targetFor(country);
    return `<tr>
      <td class="name">${esc(country)}</td>
      <td>${named} / ${target}</td>
      <td>${count(rows, (row) => row.stage === "Read the report")}</td>
      <td>${count(rows, (row) => row.stage === "Not yet checked")}</td>
      <td>${count(rows, (row) => row.stage === "Press only")}</td>
      <td>${count(rows, (row) => row.pilot === "Yes")}</td>
      <td>${count(rows, (row) => row.watch)}</td>
    </tr>`;
  }).join("");
  return `<div class="table-wrap"><table>
    <thead><tr><th>Country</th><th>Named</th><th>Report in hand</th><th>Not opened</th><th>Press only</th><th>Pilot rule</th><th>Watch</th></tr></thead>
    <tbody>${body}</tbody>
  </table></div>`;
}

function pageSchemes() {
  const rows = filteredSchemes();
  return `
    <p class="kicker">Universe</p>
    <h1>The 85 seats.</h1>
    <p class="lede">Filter the register, open a scheme, and keep a desk status. The reading note and the reason for a watch mark stay in the workbook. This public desk keeps the queue.</p>
    <div class="filters">
      <input id="q" type="search" placeholder="Search schemes" value="${esc(ui.q)}">
      ${select("country", ["All"].concat(countries()), ui.country)}
      ${select("cohort", ["All", "C1", "C2", "C3", "C4", "–"], ui.cohort)}
      ${select("stage", ["All"].concat(unique(data.schemes.map((row) => row.stage))), ui.stage)}
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th></th><th>Scheme</th><th>Country</th><th>Cohort</th><th>Public position</th><th>Desk</th><th>Your status</th></tr></thead>
        <tbody>
          ${rows.map(schemeRow).join("") || `<tr><td colspan="7" class="empty">Nothing matches these filters.</td></tr>`}
        </tbody>
      </table>
    </div>
    <p class="lede" style="margin-top:14px">${rows.length} shown.</p>
  `;
}

function schemeRow(row) {
  const status = state.schemeStatus[row.n] || "Queue";
  return `<tr data-open="${row.n}">
    <td>${row.n}</td>
    <td class="name">${esc(row.name)}${row.watch ? ' <span class="tag warn">Watch</span>' : ""}</td>
    <td>${esc(row.country)}</td>
    <td><span class="tag ink">${esc(row.cohort || "–")}</span></td>
    <td>${esc(row.publicStatus)}</td>
    <td>${esc(row.stage)}</td>
    <td>${esc(status)}</td>
  </tr>`;
}

function filteredSchemes() {
  const q = ui.q.trim().toLowerCase();
  return data.schemes.filter((row) => {
    if (ui.country !== "All" && row.country !== ui.country) return false;
    if (ui.cohort !== "All" && (row.cohort || "–") !== ui.cohort) return false;
    if (ui.stage !== "All" && row.stage !== ui.stage) return false;
    if (!q) return true;
    return `${row.name} ${row.country} ${row.regulator}`.toLowerCase().includes(q);
  });
}

function drawer(row) {
  if (!row) return "";
  const status = state.schemeStatus[row.n] || "Queue";
  const note = state.schemeNote[row.n] || "";
  const link = String(row.link || "");
  const href = /^https?:\/\//i.test(link) ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a>` : "No public link on the scan yet.";
  return `<div class="drawer-back" data-action="close">
    <aside class="drawer" role="dialog" aria-label="${esc(row.name)}">
      <button class="close" type="button" data-action="close">Close</button>
      <p class="kicker">${esc(row.country)} · ${esc(COHORT[row.cohort] || "Not assigned")}</p>
      <h2>${esc(row.name)}</h2>
      ${row.watch ? '<p><span class="tag warn">Watch mark</span> The methods lead reviews this before anyone is called ready. The reason is in the workbook.</p>' : ""}
      <dl>
        <dt>Regulator</dt><dd>${esc(row.regulator || "—")}</dd>
        <dt>Year-end</dt><dd>${esc(row.yearEnd || "—")}</dd>
        <dt>Audit</dt><dd>${esc(row.audit || "—")}</dd>
        <dt>Pilot rule</dt><dd>${esc(row.pilot || "—")}</dd>
        <dt>Full-cycle rule</dt><dd>${esc(row.fullCycle || "—")}</dd>
        <dt>Public position</dt><dd>${esc(row.publicStatus || "—")}</dd>
        <dt>Desk stage</dt><dd>${esc(row.stage || "—")}</dd>
        <dt>Legal mandate</dt><dd>${esc(row.legal || "—")}</dd>
        <dt>Request</dt><dd>${esc(row.requestType || "—")}</dd>
        <dt>Documents still to ask</dt><dd>${esc(row.docsToRequest ?? "—")} of 13</dd>
        <dt>Contact</dt><dd>${esc(row.contactRole || "—")}</dd>
        <dt>Response</dt><dd>${esc(row.response || "—")}</dd>
        <dt>Link</dt><dd>${href}</dd>
      </dl>
      <label>Your status
        <select class="status" data-scheme-status="${row.n}">
          ${SCHEME_STATUS.map((item) => `<option ${item === status ? "selected" : ""}>${esc(item)}</option>`).join("")}
        </select>
      </label>
      <label>Note on this machine
        <textarea class="note" data-scheme-note="${row.n}">${esc(note)}</textarea>
      </label>
    </aside>
  </div>`;
}

function pageEvidence() {
  return `
    <p class="kicker">What we collect</p>
    <h1>Thirteen documents, asked once, filed under five pillars.</h1>
    <p class="lede">Each document has one home. Another pillar may read the same file. The transparency pillar owns the member report. Its other checks are tests of documents that already live somewhere else.</p>
    <div class="pillars">
      ${data.pillars.map((pillar) => `
        <article class="pillar">
          <header>
            <h2>${esc(pillar.name)}</h2>
            <span class="tag gold">${pillar.weight}% · ${esc(pillar.codes)}</span>
          </header>
          <p>${esc(pillar.covers)}</p>
          <div class="docs">
            ${pillar.documents.map((doc) => `<div class="doc"><b>${esc(doc.code)}</b><div><strong>${esc(doc.name)}</strong><br><span>${esc(doc.also)}</span></div></div>`).join("")}
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function pageNumbers() {
  return `
    <p class="kicker">Quantitative template</p>
    <h1>The figures, and the document that usually already holds them.</h1>
    <p class="lede">One blank form goes to each scheme, for FY2021 to FY2025. Read the document first. Ask the scheme only for the years and the lines the papers do not contain. The funding ratio is for defined-benefit schemes. Contribution arrears skip the voluntary and personal schemes. Inflation comes from the statistics office.</p>
    <div class="table-wrap">
      <table class="num-table">
        <thead><tr><th>Code</th><th>Figure</th><th>Who</th><th>Use</th><th>Where to read it first</th></tr></thead>
        <tbody>
          ${data.numbers.map((row) => `<tr>
            <td>${esc(row.code)}</td>
            <td class="name">${esc(row.name)}</td>
            <td>${esc(row.applies)}</td>
            <td>${esc(row.use)}</td>
            <td>${esc(row.from)}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function pageSponsors() {
  const list = sponsors().filter((item) => ui.role === "All" || item.role === ui.role);
  return `
    <p class="kicker">Signature of the report</p>
    <h1>Who can put their name on the index.</h1>
    <p class="lede">The forum's signature partnership is the naming right for the Two Oceans Pension Trust Index. Put a research house, a professional body, a university centre, or a development funder on that line. A manager or administrator of the schemes themselves belongs on a track.</p>
    <div class="filters">
      ${select("role", ["All", "Signature", "Research", "Technical", "Track"], ui.role)}
    </div>
    <form class="form" id="add-sponsor">
      <strong>Add someone this list does not have</strong>
      <div class="form-row">
        <input name="name" required placeholder="Organisation">
        <select name="role">${["Signature", "Research", "Technical", "Track"].map((role) => `<option>${role}</option>`).join("")}</select>
        <input name="url" placeholder="https://">
        <button type="submit">Add</button>
      </div>
      <textarea name="why" placeholder="Why they belong in this conversation"></textarea>
    </form>
    <div class="grid-2">
      ${list.map(sponsorCard).join("") || `<p class="empty">No one in this group yet.</p>`}
    </div>
  `;
}

function sponsorCard(item) {
  const status = state.sponsorStatus[item.id] || "Not approached";
  const note = state.sponsorNote[item.id] || "";
  return `<article class="sponsor">
    <header>
      <h3>${esc(item.name)}</h3>
      <span class="tag ${item.role === "Signature" ? "gold" : "ink"}">${esc(item.role)}</span>
    </header>
    ${item.with ? `<p class="with">${esc(item.with)}</p>` : ""}
    <p>${esc(item.why)}</p>
    ${item.url ? `<p style="margin-top:8px"><a href="${esc(item.url)}" target="_blank" rel="noopener">Open the source</a></p>` : ""}
    <select class="status" data-sponsor-status="${esc(item.id)}">
      ${SPONSOR_STATUS.map((option) => `<option ${option === status ? "selected" : ""}>${esc(option)}</option>`).join("")}
    </select>
    <textarea class="note" data-sponsor-note="${esc(item.id)}" placeholder="What we said, and what comes next">${esc(note)}</textarea>
  </article>`;
}

function pageLibrary() {
  return `
    <p class="kicker">The shelf</p>
    <h1>Reports this index has to sit beside.</h1>
    <p class="lede">Each of these measures something real about pensions or African long-term capital. None of them scores named African schemes on the five pillars and then repeats that score every year.</p>
    <div class="grid-2">
      ${data.library.map((item) => `
        <article class="report">
          <header><h3>${esc(item.name)}</h3></header>
          <p class="with">${esc(item.who)}</p>
          <p>${esc(item.measures)}</p>
          <p style="margin-top:8px"><strong>Left open. </strong>${esc(item.gap)}</p>
          <p style="margin-top:8px"><a href="${esc(item.url)}" target="_blank" rel="noopener">Read it</a></p>
        </article>
      `).join("")}
    </div>
  `;
}

function pagePlan() {
  return `
    <p class="kicker">Sequence</p>
    <h1>What happens before a letter, and before a rank.</h1>
    <p class="lede">Mark a step as you take it. Adding a step keeps it on this machine until you export the notes.</p>
    <form class="form" id="add-task">
      <div class="form-row">
        <input name="title" required placeholder="Add a step">
        <input name="when" placeholder="When">
        <button type="submit">Add</button>
      </div>
    </form>
    <div class="grid-2">
      ${tasks().map(taskCard).join("")}
    </div>
  `;
}

function taskCard(item) {
  const status = state.taskStatus[item.id] || "Open";
  return `<article class="plan-item">
    <header>
      <div>
        <div class="when">${esc(item.when || "Added")}</div>
        <h3>${esc(item.title)}</h3>
      </div>
    </header>
    <p>${esc(item.detail || "")}</p>
    <select class="status" data-task-status="${esc(item.id)}">
      ${TASK_STATUS.map((option) => `<option ${option === status ? "selected" : ""}>${esc(option)}</option>`).join("")}
    </select>
  </article>`;
}

function select(name, options, current) {
  return `<select data-filter="${name}">${options.map((option) => `<option ${option === current ? "selected" : ""}>${esc(option)}</option>`).join("")}</select>`;
}

function unique(values) {
  return values.filter((value, index) => values.indexOf(value) === index);
}

function render() {
  const pages = {
    desk: pageDesk,
    schemes: pageSchemes,
    evidence: pageEvidence,
    numbers: pageNumbers,
    sponsors: pageSponsors,
    library: pageLibrary,
    plan: pagePlan
  };
  document.getElementById("app").innerHTML = shell(pages[view()]());
}

function onClick(event) {
  const open = event.target.closest("[data-open]");
  const action = event.target.closest("[data-action]");
  if (open && !event.target.closest("a, button, input, select, textarea")) {
    ui.open = Number(open.dataset.open);
    render();
    return;
  }
  if (!action) return;
  if (action.dataset.action === "close") {
    const inside = event.target.closest(".drawer");
    const closer = event.target.closest("button[data-action='close']");
    if (inside && !closer) return;
    ui.open = null;
    render();
  }
  if (action.dataset.action === "export") exportNotes();
}

function onChange(event) {
  const filter = event.target.dataset.filter;
  if (filter) {
    ui[filter] = event.target.value;
    render();
    return;
  }
  if (event.target.dataset.schemeStatus) {
    state.schemeStatus[event.target.dataset.schemeStatus] = event.target.value;
    save();
  }
  if (event.target.dataset.sponsorStatus) {
    state.sponsorStatus[event.target.dataset.sponsorStatus] = event.target.value;
    save();
  }
  if (event.target.dataset.taskStatus) {
    state.taskStatus[event.target.dataset.taskStatus] = event.target.value;
    save();
  }
}

function onInput(event) {
  if (event.target.id === "q") {
    ui.q = event.target.value;
    const tbody = document.querySelector("tbody");
    if (!tbody) return;
    const rows = filteredSchemes();
    tbody.innerHTML = rows.map(schemeRow).join("") || `<tr><td colspan="7" class="empty">Nothing matches these filters.</td></tr>`;
    const caption = document.querySelector(".main .lede:last-of-type");
    if (caption) caption.textContent = `${rows.length} shown.`;
    return;
  }
  if (event.target.dataset.schemeNote) {
    state.schemeNote[event.target.dataset.schemeNote] = event.target.value;
    save();
  }
  if (event.target.dataset.sponsorNote) {
    state.sponsorNote[event.target.dataset.sponsorNote] = event.target.value;
    save();
  }
}

function onSubmit(event) {
  if (event.target.id === "add-sponsor") {
    event.preventDefault();
    const form = event.target;
    const name = form.name.value.trim();
    if (!name) return;
    state.customSponsors.push({
      id: `custom-${Date.now()}`,
      role: form.role.value,
      name,
      with: "",
      why: form.why.value.trim(),
      url: form.url.value.trim(),
      order: 100
    });
    save();
    render();
  }
  if (event.target.id === "add-task") {
    event.preventDefault();
    const title = event.target.title.value.trim();
    if (!title) return;
    state.customTasks.push({
      id: `task-${Date.now()}`,
      when: event.target.when.value.trim() || "Added",
      title,
      detail: ""
    });
    save();
    render();
  }
}

function exportNotes() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "apti-desk-notes.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

function onImport(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const next = JSON.parse(reader.result);
    state = Object.assign(blankState(), next);
    save();
    render();
  };
  reader.readAsText(file);
}

async function boot() {
  const names = ["schemes", "sponsors", "library", "pillars", "numbers", "plan"];
  const files = await Promise.all(names.map((name) => fetch(`data/${name}.json`).then((response) => {
    if (!response.ok) throw new Error(name);
    return response.json();
  })));
  names.forEach((name, index) => {
    data[name] = files[index];
  });
  document.body.addEventListener("click", onClick);
  document.body.addEventListener("change", onChange);
  document.body.addEventListener("input", onInput);
  document.body.addEventListener("submit", onSubmit);
  document.body.addEventListener("change", (event) => {
    if (event.target.id === "import-file") onImport(event);
  });
  window.addEventListener("hashchange", () => {
    ui.open = null;
    render();
  });
  render();
}

boot().catch(() => {
  document.getElementById("app").innerHTML = `<main class="main"><h1>The desk files did not load.</h1><p class="lede">Open this through the GitHub Pages address. Opening the HTML file directly blocks the data files.</p></main>`;
});
