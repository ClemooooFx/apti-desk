const VIEWS = [
  ["index", "Index", "The index"],
  ["method", "Method"],
  ["participate", "Take part"],
  ["governance", "Governance"],
  ["results", "Results"],
  ["questions", "Questions"],
  ["desk", "Desk", "The work"],
  ["roadmap", "Roadmap"],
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
const ui = { q: "", country: "All", cohort: "All", stage: "All", role: "All", open: null, refresh: null };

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
  if (!name) return "index";
  return VIEWS.some(([id]) => id === name) ? name : "index";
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
          ${VIEWS.map(([id, label, group]) => `${group ? `<div class="nav-label">${group}</div>` : ""}<a href="#${id}" ${current === id ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
        </nav>
        <div class="rail-note">
          <p>Notes you type here stay in this browser. Export them before you change machines.</p>
          <div class="rail-actions">
            <button type="button" data-action="refresh">Refresh</button>
            <button type="button" data-action="export">Export notes</button>
            <label class="file-btn">Import<input id="import-file" type="file" accept="application/json" hidden></label>
          </div>
        </div>
      </aside>
      <main class="main"><p class="status-flag">Proposed · consultation draft v0.1 · 21 October 2026 · No institution has been ranked</p>${body}</main>
    </div>
    ${ui.open ? drawer(data.schemes.find((row) => row.n === ui.open)) : ""}
    ${ui.refresh ? refreshPanel() : ""}
  `;
}

function pageIndex() {
  return `
    <p class="kicker">Africa Pension Trust Index</p>
    <h1>Trusted governance. Accountable investment. Better retirement outcomes.</h1>
    <p class="lede">APTI is a proposed annual benchmark of how African pension institutions govern investments, disclose costs and risks, and protect members. The founding pilot is to be introduced with the Two Oceans Forum in Cape Town, 2–5 March 2027. Public rankings are a later step, and only if the readiness tests pass.</p>
    <div class="grid-3">
      <article class="card"><h3>Why it matters</h3><p>Better institutions protect retirement promises. The index looks at the practices behind those promises, using documents rather than reputation or the size of the fund.</p></article>
      <article class="card"><h3>What a participant receives</h3><p>A confidential five-pillar diagnostic, an evidence-gap report, and improvement priorities. Core participation is proposed free. A forum ticket is not required.</p></article>
      <article class="card"><h3>Where we are</h3><p>The method is in consultation and independent governance is still being formed. No institution has been ranked. This is not a market index, a licence, a credit rating, or an investment recommendation.</p></article>
    </div>
    <div class="section-head"><h2>Five pillars</h2><p>Weights are proposed and will be tested in the pilot. They are not yet validated.</p></div>
    <div class="weights">
      ${data.pillars.map((pillar) => `<article class="weight"><b>${pillar.weight}%</b><span>${esc(pillar.name)}</span><br>${esc(pillar.codes)}</article>`).join("")}
    </div>
    <div class="section-head"><h2>Start here</h2></div>
    <div class="grid-3">
      <article class="card"><h3><a href="#method">Read the draft method</a></h3><p>Forty indicators, four cohorts, and the rule that a missing document stays in the score.</p></article>
      <article class="card"><h3><a href="#participate">Express interest</a></h3><p>Six steps, from a note of interest to a confidential diagnostic. No member records.</p></article>
      <article class="card"><h3><a href="#results">See the results page</a></h3><p>It states the publication status. There is no league table on it.</p></article>
    </div>
  `;
}

function pageMethod() {
  return `
    <p class="kicker">Draft method · v0.1</p>
    <h1>A clear method, before a public score.</h1>
    <p class="lede">Forty indicators, eight in each pillar, each scored from 0 to 4 against a written anchor. A pillar score is 100 times the points earned, divided by 4 times the number of items that apply. The index is 30% governance, 25% investment, 15% transparency, 15% member outcomes and 15% resilience. Weights are a proposal for the pilot.</p>
    <div class="grid-2">
      <article class="card">
        <h2>Three layers, kept apart</h2>
        <ul class="rules">
          <li>The practice score comes from the five pillars and the documents that evidence them.</li>
          <li>Returns, inflation, the benchmark and the funding ratio sit on a dashboard. They are not terms in the 2027 composite.</li>
          <li>The public-disclosure checks are a separate test. They are not blended quietly into confidential evidence.</li>
        </ul>
      </article>
      <article class="card">
        <h2>Who can be compared</h2>
        <ul class="rules">
          <li>C1 is a funded defined-benefit scheme. Its funding level is not treated as investment skill.</li>
          <li>C2 is a funded defined-contribution or umbrella scheme, scored as a scheme, not as each product.</li>
          <li>C3 is a statutory social-security institution, and only its pension-reserve function.</li>
          <li>C4 is voluntary, personal or informal. It stays exploratory until enough comparable schemes exist.</li>
        </ul>
      </article>
    </div>
    <div class="section-head"><h2>Before any rank is published</h2></div>
    <div class="grid-3">
      <article class="card"><h3>Evidence coverage</h3><p>A public result needs at least 90% verified evidence overall and 80% in each pillar, including the critical governance, audit and custody checks.</p></article>
      <article class="card"><h3>Two assessors</h3><p>Two people score each institution independently. A wide gap goes to adjudication. A quality reviewer samples the files. Sponsors do not see the scoring.</p></article>
      <article class="card"><h3>A free challenge</h3><p>The institution reviews the facts first. An appeal goes to people who did not score the file. There is no fee and no negotiation.</p></article>
    </div>
    <p class="lede">A rank, when one exists, is only inside a cohort of 10 or more schemes from 3 or more countries. Edition one does not publish one table for the whole continent. Standards named in the method are design references. They are not an endorsement by those organisations.</p>
  `;
}

function pageParticipate() {
  return `
    <p class="kicker">Founding pilot</p>
    <h1>Help test a benchmark worthy of the promises it examines.</h1>
    <p class="lede">The invitation is to legally constituted pension schemes and social-security institutions with a pension-investment mandate. An administrator may help, but the accountable scheme is the participant. Insurers, consultants, asset managers and administrators are not ranked entities in edition one.</p>
    <div class="grid-3">
      ${[
        ["1", "Express interest", "Send the note below. It is not a place on the pilot."],
        ["2", "Confirm the mandate", "Country, cohort, legal authority, and any relationship that needs a recusal."],
        ["3", "Agree the terms", "Evidence, privacy and factual review. Counsel clears the cross-border terms first."],
        ["4", "Send the evidence", "Accounts, policies, controls and aggregate service figures. Redacted. No member names."],
        ["5", "Receive the diagnostic", "Independent reading, then a chance to correct the facts."],
        ["6", "Use the priorities", "A confidential gap report and a 90-day improvement list. Not a rank."]
      ].map(([n, title, text]) => `<article class="card"><p class="when">Step ${n}</p><h3>${title}</h3><p>${text}</p></article>`).join("")}
    </div>
    <div class="section-head"><h2>Do not send</h2><p>Member names, identity numbers, health records, individual benefit cases, bank details, passwords, raw vulnerability files, or unredacted regulatory investigations.</p></div>
    <form class="form" id="interest-form">
      <h2>Express interest</h2>
      <p>This note goes to institute@finnettrust.com. It does not confirm assessment, eligibility, or a rank.</p>
      <div class="form-row">
        <input name="institution" required placeholder="Legal name of the institution">
        <input name="country" required placeholder="Country">
        <select name="model" aria-label="Mandate">
          <option>Funded defined benefit</option>
          <option>Funded defined contribution</option>
          <option>Statutory social security</option>
          <option>Voluntary or informal</option>
          <option>Other</option>
        </select>
      </div>
      <div class="form-row">
        <input name="person" required placeholder="Authorised contact">
        <input name="role" required placeholder="Role">
        <input name="email" type="email" required placeholder="Email">
      </div>
      <textarea name="note" placeholder="Anything the secretariat should know. No member records."></textarea>
      <label class="check"><input name="privacy" type="checkbox" required> I understand this is an expression of interest only, and that personal member records must not be attached.</label>
      <button type="submit">Send the note</button>
      <p id="interest-result"></p>
    </form>
  `;
}

function pageGovernance() {
  return `
    <p class="kicker">Independence</p>
    <h1>Independence has to be built before it is claimed.</h1>
    <p class="lede">Finnet Nexus Group proposes the index. The Executive School of Governance and Management may host the secretariat. Finnet also provides financial services, so the scoring has to sit apart from the firms that sell those services. That separation is not finished.</p>
    <div class="grid-2">
      <article class="card">
        <h2>What is proposed</h2>
        <ul class="rules">
          <li>A council of seven voting members, at least five of them independent, with an independent chair.</li>
          <li>A methods committee that keeps the codebook, and an assessor team that applies it.</li>
          <li>An appeals panel of at least three people who did not score the file.</li>
          <li>Sponsor-blind scoring. Research support cannot buy a score or a place in the results.</li>
          <li>Appointments, interests, ownership and funders published before anyone calls the index independent.</li>
        </ul>
      </article>
      <article class="card">
        <h2>What is true today</h2>
        <ul class="rules">
          <li>The chair, the council and the methods lead are not yet appointed.</li>
          <li>No regulator or standards body has endorsed the index.</li>
          <li>A Finnet-related scheme will not enter the founding public rankings. It may take part in a confidential learning review, with the relationship disclosed.</li>
          <li>A concern can be sent to institute@finnettrust.com. An independent channel will be opened before any evidence is collected.</li>
        </ul>
      </article>
    </div>
  `;
}

function pageResults() {
  return `
    <p class="kicker">Publication status</p>
    <h1>No institutional rankings have been published.</h1>
    <p class="lede">The 2027 founding pilot is meant to test the method and to give confidential diagnostics. An expression of interest, a place in the pilot, or sponsorship of the forum is not a score and not an endorsement.</p>
    <div class="grid-3">
      <article class="card"><h3>March 2027</h3><p>The method and the pilot are introduced in Cape Town. If the pilot is ready, the public note is anonymised. It is not a ranking.</p></article>
      <article class="card"><h3>March 2028</h3><p>The first assessed edition is the target, and only if evidence coverage, independence, legal basis and reviewer capacity all hold.</p></article>
      <article class="card"><h3>When a result exists</h3><p>This page will show the reference date, the method version, the cohorts, the coverage, the limits, and the correction history. A small or incomparable group stays unranked.</p></article>
    </div>
    <p class="lede">There is no universal winner. Where schemes cannot be compared, the published note will be a maturity band or an anonymised finding.</p>
  `;
}

function pageQuestions() {
  const items = [
    ["Is this an awards competition?", "No. It is an evidence assessment with a factual review and an appeal. A dinner, a fee, or a sponsorship cannot change a result."],
    ["Is it the first index of its kind in Africa?", "That claim is not made. International disclosure benchmarks and African market studies already exist. APTI is a scheme-level stewardship assessment."],
    ["Does the highest return win?", "No. The founding score is about practices. Returns sit on a dashboard beside the score."],
    ["Do countries compete?", "No. Schemes are grouped by mandate. A country ranking is not inferred."],
    ["Is a forum ticket required?", "No. Core participation is proposed free, and it is separate from the event."],
    ["Will you collect member records?", "No. The request is for institutional documents and totals. Names, identity numbers, health records and individual cases are refused."],
    ["Is the scoring already independent?", "Not yet. The council and the methods lead are still to be appointed."],
    ["What does sponsorship buy?", "Acknowledgement of research support. It does not buy a better score or a place in a table."],
    ["Can a result be challenged?", "Yes. Factual review, then an independent appeal, under published deadlines, with no fee."],
    ["When will ranks appear?", "Only after the readiness gates. The target for a first assessed release is March 2028, if validation holds."],
    ["Can a Finnet-related scheme appear?", "Not in the founding public rankings."]
  ];
  return `
    <p class="kicker">Questions</p>
    <h1>Eligibility, cost, evidence and independence.</h1>
    <div class="pillars">
      ${items.map(([q, a]) => `<article class="card"><h3>${q}</h3><p>${a}</p></article>`).join("")}
    </div>
  `;
}

function snapshot() {
  const rows = data.schemes;
  const named = count(rows, (row) => row.stage !== "Needs a name");
  const reading = count(rows, (row) => row.stage === "Read the report");
  const unchecked = count(rows, (row) => row.stage === "Not yet checked");
  const press = count(rows, (row) => row.stage === "Press only");
  const ready = count(rows, (row) => row.stage === "Ready to request");
  const sent = count(rows, (row) => row.response && row.response !== "Not sent");
  const signature = sponsors().filter((item) => item.role === "Signature");
  const signatureStarted = signature.filter((item) => (state.sponsorStatus[item.id] || "Not approached") !== "Not approached").length;
  return {
    n: rows.length,
    named,
    gaps: rows.length - named,
    reading,
    unchecked,
    press,
    ready,
    sent,
    pilot: count(rows, (row) => row.pilot === "Yes"),
    watch: count(rows, (row) => row.watch),
    opened: named - unchecked,
    signature: signature.length,
    signatureStarted
  };
}

function meter(label, done, total) {
  const width = total ? Math.max(0, Math.min(100, Math.round(100 * done / total))) : 0;
  return `<div class="bar-row meter-row"><span>${esc(label)}</span><div class="track"><i style="width:${width}%"></i></div><b>${done}/${total}</b></div>`;
}

function roadFlags(p) {
  const readDone = p.reading === 0 && p.unchecked === 0;
  return [
    { id: "named", start: "2026-10-01", date: "2026-12-07", title: "Seats named", outcome: `${p.named} of ${p.n} named`, note: "Two Côte d'Ivoire seats stay empty on purpose.", done: p.gaps <= 2 },
    { id: "read", start: "2026-12-07", date: "2026-12-31", title: "Public read", outcome: `${p.ready} of ${p.ready + p.reading} reports coded`, note: `${p.unchecked} schemes have not been opened.`, done: readDone },
    { id: "terms", start: "2026-12-31", date: "2027-01-31", title: "Terms cleared", outcome: "Counsel, then the questionnaire", note: "A letter stays unsent until this is done.", done: false },
    { id: "pilot", start: "2027-01-31", date: "2027-02-28", title: "February pilot", outcome: `${p.pilot} schemes already qualify`, note: "Consented schemes that pass the audit rule only.", done: false },
    { id: "forum", start: "2027-02-28", date: "2027-03-03", title: "Cape Town launch", outcome: "The method, not a rank", note: "Forum 2–5 March. APTI is introduced on Wednesday 3 March.", done: false },
    { id: "recruit", start: "2027-03-03", date: "2027-04-30", title: "Recruitment opens", outcome: "Letters at full scale", note: "Most schemes still need the next set of accounts.", done: false },
    { id: "cycle", start: "2027-04-30", date: "2027-09-30", title: "Reference date", outcome: "Full-cycle accounts", note: "30 September 2027. The audit cut-off is 30 March 2026.", done: false },
    { id: "review", start: "2027-09-30", date: "2028-02-15", title: "Factual review", outcome: "Appeals and sign-off", note: "The institution sees the facts before anything is published.", done: false },
    { id: "edition", start: "2028-02-15", date: "2028-03-31", title: "Assessed edition", outcome: "Only if the gates hold", note: "90% evidence overall and 80% in each pillar, inside a large enough cohort.", done: false }
  ];
}

function flagState(flag, today) {
  if (flag.done) return "done";
  const t = today.getTime();
  if (t > Date.parse(flag.date)) return "open";
  if (t > Date.parse(flag.start)) return "now";
  return "ahead";
}

function flagAt(index, count) {
  if (count <= 1) return 50;
  return 8 + (index / (count - 1)) * 84;
}

function nowAt(flags) {
  const today = Date.now();
  const points = [{ time: Date.parse("2026-10-01"), at: 0 }].concat(
    flags.map((flag, index) => ({ time: Date.parse(flag.date), at: flagAt(index, flags.length) })),
    [{ time: Date.parse("2028-03-31"), at: 100 }]
  );
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    if (today <= b.time) {
      const span = b.time - a.time || 1;
      const u = Math.min(1, Math.max(0, (today - a.time) / span));
      return a.at + u * (b.at - a.at);
    }
  }
  return 100;
}

function legBrief(flag, p) {
  if (flag.id === "read") {
    return {
      title: "This month: finish the public read",
      lead: "Code the reports already in hand, and open the schemes nobody has checked. The number form and the scheme letters wait.",
      bars: [
        ["Reports coded", p.ready, p.ready + p.reading],
        ["Schemes opened", p.opened, p.named]
      ],
      pending: [
        `${p.reading} reports are in hand. None have all eight transparency checks coded.`,
        `${p.unchecked} schemes have not been opened.`,
        `${p.watch} watch marks go to the methods lead. The schemes stay in the universe.`,
        "Data-sharing terms are not cleared, so the questionnaire stays a draft."
      ],
      next: "Next flag: counsel clears the terms. A letter then asks only for the documents the public read did not find."
    };
  }
  if (flag.id === "terms") {
    return {
      title: "This month: clear the terms",
      lead: "Counsel reviews data-sharing and cross-border terms. Finish any report that is still unread. Letters stay on hold.",
      bars: [
        ["Reports coded", p.ready, p.ready + p.reading],
        ["Schemes opened", p.opened, p.named]
      ],
      pending: ["The questionnaire cannot go out as a final form until counsel has cleared it."],
      next: "Next flag: the February pilot, and only with schemes that already pass the audit rule."
    };
  }
  if (flag.id === "pilot") {
    return {
      title: "This month: the consented pilot",
      lead: `${p.pilot} schemes already pass the audit rule. The pilot is that small set, after consent, not the full 85.`,
      bars: [["Pilot-rule schemes", p.pilot, p.n], ["Letters sent", p.sent, p.n]],
      pending: ["A scheme that fails the 31 December 2026 audit rule waits for the later cycle."],
      next: "Next flag: Cape Town, Wednesday 3 March 2027. Launch the method."
    };
  }
  return {
    title: flag.title,
    lead: flag.note,
    bars: [["Letters sent", p.sent, p.n], ["Reports coded", p.ready, Math.max(p.ready + p.reading, 1)]],
    pending: [flag.outcome],
    next: "The assessed edition is March 2028, and only if the coverage gates hold."
  };
}

function deskProgress() {
  const p = snapshot();
  const today = new Date();
  const flags = roadFlags(p).map((flag) => Object.assign(flag, { state: flagState(flag, today) }));
  const current = flags.find((flag) => flag.state === "now") || flags.find((flag) => flag.state === "open") || flags[flags.length - 1];
  const brief = legBrief(current, p);
  return `
    <div class="section-head">
      <h2>Where the work stands</h2>
      <p><a href="#roadmap">Open the roadmap</a></p>
    </div>
    <div class="grid-2">
      <section class="card">
        <h2>Across the whole job</h2>
        <p>The index scores how a scheme is governed. It does not score size or the return. Nothing has been scored.</p>
        <h3>Accomplished</h3>
        <ul class="rules">
          <li>${p.named} of ${p.n} seats are named. ${p.gaps} Côte d'Ivoire seats stay empty on purpose.</li>
          <li>${p.press} schemes are classified as press only.</li>
          <li>${p.pilot} schemes already pass the February audit rule.</li>
          <li>${p.sent} letters have been sent. Holding them is the correct position until the read and the terms are finished.</li>
        </ul>
        <h3>Still pending</h3>
        <ul class="rules">
          <li>${p.reading} reports in hand. A read is finished only when all eight transparency checks are coded. None are finished.</li>
          <li>${p.unchecked} schemes not opened.</li>
          <li>${p.watch} watch marks for the methods lead.</li>
          <li>Terms not cleared. Questionnaire still a draft. ${p.signatureStarted} of ${p.signature} signature houses approached.</li>
        </ul>
      </section>
      <section class="card meter">
        <h2>${esc(brief.title)}</h2>
        <p>${esc(brief.lead)}</p>
        <div class="bars">
          ${brief.bars.map(([label, done, total]) => meter(label, done, total)).join("")}
        </div>
        <ul class="rules">
          ${brief.pending.map((line) => `<li>${esc(line)}</li>`).join("")}
        </ul>
        <p>${esc(brief.next)}</p>
      </section>
    </div>
  `;
}

function pageDesk() {
  const rows = data.schemes;
  const named = count(rows, (row) => row.stage !== "Needs a name");
  const stages = ["Read the report", "Not yet checked", "Press only", "Needs a name"];
  return `
    <p class="kicker">Africa Pension Trust Index</p>
    <h1>One desk for the index and the research around it.</h1>
    <p class="lede">Eighty-five seats, fifteen countries, five pillars. This page is the working view: who is in the universe, which documents belong to which pillar, which numbers can be read out of those documents, and who to approach to put a name on the report. It does not score anyone. The scheme register is read from the workbook kept in this project.</p>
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
    ${deskProgress()}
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
    <p class="lede">Each of these measures something real about pensions or African long-term capital. None of them scores named African schemes on the five pillars and then repeats that score every year. The APTI Annual Review has not been published. The draft method on this site is the only APTI paper available.</p>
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

function pageRoadmap() {
  const p = snapshot();
  const today = new Date();
  const flags = roadFlags(p).map((flag, index, all) => Object.assign(flag, {
    state: flagState(flag, today),
    at: flagAt(index, all.length),
    side: index % 2 === 0 ? "up" : "down"
  }));
  const here = Math.max(0, Math.min(100, nowAt(flags)));
  const when = today.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const current = flags.find((flag) => flag.state === "now" || flag.state === "open");
  return `
    <p class="kicker">Roadmap</p>
    <h1>From a named universe to a method in Cape Town, and a rank only in 2028.</h1>
    <p class="lede">Today is ${esc(when)}. The marker sits on ${esc(current ? current.title : "the assessed edition")}. The Wednesday 3 March 2027 flag is the conference launch: the method and the confidential pilot. The last flag is the first assessed edition, in March 2028, if the coverage gates hold.</p>
    <div class="race-scroll">
      <div class="race-board">
        <div class="race-rail" aria-hidden="true"><i style="width:${here}%"></i><b class="race-now" style="left:${here}%">Now</b></div>
        <ol class="race-flags">
          ${flags.map((flag) => {
            const label = `<div><b>${esc(flag.title)}</b><small>${esc(flag.date.slice(8, 10).replace(/^0/, ""))} ${esc(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(flag.date.slice(5, 7)) - 1])} ${esc(flag.date.slice(0, 4))}</small><span>${esc(flag.outcome)}</span></div>`;
            const pennant = `<span class="pennant" aria-hidden="true"></span>`;
            return `<li class="flag ${flag.side} ${flag.state}" style="left:${flag.at}%">${flag.side === "up" ? label + pennant : pennant + label}</li>`;
          }).join("")}
        </ol>
      </div>
    </div>
    <p class="legend"><span class="done">Done</span><span class="now">Now</span><span class="ahead">Ahead</span><span class="open">Still open</span></p>
    <div class="section-head"><h2>What each flag is for</h2></div>
    <ol class="flag-list">
      ${flags.map((flag) => `<li class="${flag.state}"><b>${esc(flag.title)}</b> <span class="tag ink">${esc(flag.state === "now" ? "Now" : flag.state === "done" ? "Done" : flag.state === "open" ? "Still open" : "Ahead")}</span><p>${esc(flag.note)} ${esc(flag.outcome)}.</p></li>`).join("")}
    </ol>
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

const REFRESH_STEPS = [
  "Open the workbook in this project",
  "Read the scheme register",
  "Rewrite the desk register",
  "Reload the page"
];

function refreshPanel() {
  const job = ui.refresh;
  const steps = job.steps.map((step) => `<li class="${step.state}">${esc(step.label)}</li>`).join("");
  const count = job.running ? `<b>${job.left}</b><span>seconds left</span>` : `<b>0</b><span>seconds left</span>`;
  const note = job.error ? `<p class="refresh-error">${esc(job.error)}</p>` : `<p>${esc(job.message || "Reading the workbook and rewriting the register.")}</p>`;
  const closer = job.running ? "" : `<button type="button" class="close" data-action="dismiss-refresh">Close</button>`;
  return `<div class="refresh-back">
    <section class="refresh-panel" role="dialog" aria-label="Refresh">
      ${closer}
      <p class="kicker">Refresh</p>
      <h2>Updating the register</h2>
      <div class="refresh-count">${count}</div>
      <ol class="refresh-steps">${steps}</ol>
      ${note}
    </section>
  </div>`;
}

async function startRefresh() {
  if (ui.refresh && ui.refresh.running) return;
  ui.refresh = {
    running: true,
    left: 8,
    steps: REFRESH_STEPS.map((label, index) => ({ label, state: index === 0 ? "run" : "wait" })),
    message: "",
    error: ""
  };
  render();
  const timer = setInterval(() => {
    if (!ui.refresh || !ui.refresh.running) {
      clearInterval(timer);
      return;
    }
    ui.refresh.left = Math.max(0, ui.refresh.left - 1);
    const current = Math.min(REFRESH_STEPS.length - 1, Math.floor((8 - ui.refresh.left) / 2));
    ui.refresh.steps.forEach((step, index) => {
      step.state = index < current ? "done" : index === current ? "run" : "wait";
    });
    render();
  }, 1000);
  try {
    const response = await fetch("/api/refresh", { method: "POST" });
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "The refresh did not finish.");
    const fresh = await fetch(`data/schemes.json?t=${Date.now()}`);
    data.schemes = await fresh.json();
    clearInterval(timer);
    ui.refresh = {
      running: false,
      left: 0,
      steps: REFRESH_STEPS.map((label) => ({ label, state: "done" })),
      message: `${body.schemes} schemes rewritten from the workbook in ${body.seconds} seconds.`,
      error: ""
    };
    render();
  } catch (error) {
    clearInterval(timer);
    ui.refresh.running = false;
    ui.refresh.left = 0;
    ui.refresh.error = String(error.message || error).includes("JSON")
      ? "This page cannot run the script. Open http://127.0.0.1:8766/ and use Refresh there."
      : error.message;
    render();
  }
}

function unique(values) {
  return values.filter((value, index) => values.indexOf(value) === index);
}

function render() {
  const pages = {
    index: pageIndex,
    method: pageMethod,
    participate: pageParticipate,
    governance: pageGovernance,
    results: pageResults,
    questions: pageQuestions,
    desk: pageDesk,
    roadmap: pageRoadmap,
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
  if (action.dataset.action === "refresh") startRefresh();
  if (action.dataset.action === "dismiss-refresh") {
    ui.refresh = null;
    render();
  }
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
  if (event.target.id === "interest-form") {
    event.preventDefault();
    const form = event.target;
    const body = [
      `Institution: ${form.institution.value.trim()}`,
      `Country: ${form.country.value.trim()}`,
      `Mandate: ${form.model.value}`,
      `Contact: ${form.person.value.trim()}`,
      `Role: ${form.role.value.trim()}`,
      `Email: ${form.email.value.trim()}`,
      "",
      form.note.value.trim() || "(no further note)"
    ].join("\n");
    const link = document.createElement("a");
    link.href = `mailto:institute@finnettrust.com?subject=${encodeURIComponent("APTI founding pilot")}&body=${encodeURIComponent(body)}`;
    link.click();
    const result = document.getElementById("interest-result");
    if (result) result.textContent = "Your email programme should now be open. Sending the note records interest only. It does not confirm a place on the pilot.";
    return;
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
