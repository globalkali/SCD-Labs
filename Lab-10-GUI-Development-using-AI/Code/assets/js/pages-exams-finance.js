/* Results, seating, admit cards, evaluations, ledger, payments. */

const examsHead = (active) => html`
  ${pageHead("Exams & results", `${TERM.name} · mid-term window not yet published`, html`<a class="btn" href="#/academics/timetable">Timetable</a>`)}
  ${tabs([["Assessment results", "#/exams/results"], ["Seating plan", "#/exams/seating"], ["Admit cards", "#/exams/admit"], ["Exams & surveys", "#/exams/surveys"]], active)}`;

route("/exams/results", {
  title: "Assessment results", group: "Exams & results", nav: "results",
  page: () => html`${examsHead("#/exams/results")}
    <div class="grid g-4">
      ${stat({ label: "Assessments", value: 0, unit: `/ ${registered().length} courses`, foot: "Nothing published yet this term" })}
      ${stat({ label: "Class average", value: "—", foot: "Available with the first result" })}
      ${stat({ label: "Best course", value: "—", foot: "No graded assessments" })}
      ${stat({ label: "Last checked", small: true, value: fmtShort(S.resultsChecked), foot: `At ${S.resultsChecked.slice(11)}` })}
    </div>
    <div class="card mt-16"><div class="card-head"><h3>Assessment results</h3>${badge(TERM.name)}</div>
      ${empty("chart", "No results published yet", "Results appear here once a course instructor publishes them.", html`<button class="btn btn-sm" data-action="check-results">Check again</button>`)}
      <div class="card-foot"><span>Covers quizzes, assignments, mid-terms and labs. See <a href="#/academics/transcript">past semesters</a>.</span></div></div>`,
});
ACTIONS["check-results"] = () => { update((s) => { s.resultsChecked = stamp(); }); toast("Checked. No new results."); };

route("/exams/seating", {
  title: "Seating plan", group: "Exams & results", nav: "seating",
  page: () => html`${examsHead("#/exams/seating")}
    <div class="grid g-main">
      <div class="card"><div class="card-head"><h3>Mid-term seating</h3>${badge("Not published", "amber")}</div>
        ${empty("seat", "Seat numbers not available", `The examination office has not published the ${TERM.name} mid-term seating plan yet.`, html`<label class="check"><input type="checkbox" id="seat-pref" data-pref="seating"${S.prefs.seating && html` checked`}> Notify me when it is published</label>`)}
        <div class="card-foot"><span>Usually published 5 days before the first paper.</span></div></div>
      <div class="stack">
        <div class="card"><div class="card-head"><h3>What you will see</h3></div><ul class="list">
          ${listItem({ ico: "pin", title: "Room and seat number", meta: "Per paper, with building and block" })}
          ${listItem({ ico: "clock", title: "Reporting time", meta: "Arrive 20 minutes before the paper starts" })}
          ${listItem({ ico: "card", title: "Admit card", meta: "Issued in the Admit cards tab", right: html`<a class="btn btn-sm" href="#/exams/admit">Open</a>` })}</ul></div>
        ${callout("Fee clearance required", "Your account is settled, so you are eligible for an admit card once the plan is published.")}
      </div>
    </div>`,
});

route("/exams/admit", {
  title: "Admit cards", group: "Exams & results", nav: "admit",
  page: () => {
    const a = attendanceSummary(), labs = registered().filter((c) => c.type === "Lab");
    const card = (title, status, text, rows, action) => html`<div class="card"><div class="card-head"><h3>${title}</h3>${status}</div><div class="card-body"><p class="small muted flush">${text}</p><dl class="dl mt-16">${rows.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl><div class="mt-16">${action}</div></div></div>`;
    const lead = labs.find((c) => c.faculty);
    const att = html`${a.average}% ${badge("OK", "green")}`, fee = badge("Fee cleared", "green");
    return html`${examsHead("#/exams/admit")}
      <div class="grid g-3">
        ${card("Mid-term admit card", badge("Pending", "amber"), "Issued after the seating plan is published and your attendance is verified.", [["Eligibility", fee], ["Attendance", att], ["Papers", `${registered().length} courses`]], html`<button class="btn btn-block" disabled>Not issued yet</button>`)}
        ${card("Final admit card", badge("Not issued"), "Available two weeks before the final examination week.", [["Eligibility", fee], ["Attendance", att], ["Expected", "Dec 2026"]], html`<button class="btn btn-block" disabled>Not available yet</button>`)}
        ${card("Lab admit card", badge("Separate"), "Lab practical cards are issued by the lab coordinator, separately from theory papers.", [["Labs this term", labs.length], ["Coordinator", lead ? lead.faculty : "To be confirmed"], ["Location", lead ? rooms(lead) : "—"]],
          html`<a class="btn btn-primary btn-block" href="#/services/messages?to=${encodeURIComponent(lead ? lead.faculty : OFFICES[0])}&subject=${encodeURIComponent("Lab admit card request")}">Request via coordinator</a>`)}
      </div>`;
  },
});

/* ------------------------------- evaluations ----------------------------- */

route("/exams/surveys", {
  title: "Exams & surveys", group: "Exams & results", nav: "surveys",
  page: () => {
    const list = EVALUATIONS.filter((c) => S.courses.includes(c)).map(findCourse), pending = pendingEvaluations().length, open = evaluationsOpen();
    return html`${examsHead("#/exams/surveys")}
      <div class="grid g-main">
        <div class="card"><div class="card-head"><h3>Teacher evaluations</h3>${pending ? badge(`${pending} pending`, "amber") : badge("All done", "green")}<div class="right"><span class="small muted">${open ? "Closes" : "Closed"} ${fmtDate(TERM.evaluationsClose)}</span></div></div>
          <ul class="list">${list.map((c) => {
            const done = S.evaluations[c.code];
            return listItem({ ico: done ? "tick" : "clipboard", tone: done ? "green" : "amber", title: c.name, meta: `${c.code} · ${c.faculty || "Faculty to be confirmed"}${done ? ` · sent ${fmtDate(done.at)}` : ""}`,
              right: done ? badge("Completed", "green") : open ? html`<a class="btn btn-sm btn-primary" href="#/exams/surveys/${slug(c.code)}">Evaluate</a>` : badge("Missed", "red") });
          })}</ul>
          <div class="card-foot"><span>Evaluations are anonymous and are released to faculty only after grades are submitted.</span></div></div>
        <div class="card"><div class="card-head"><h3>Online exams</h3></div>${empty("screen", "No online exams scheduled", "This term's assessments are on campus.")}</div>
      </div>`;
  },
});

route("/exams/surveys/:id", {
  title: "Teacher evaluation", group: "Exams & results", nav: "surveys",
  page: ({ params }) => {
    const c = pendingEvaluations().find((x) => slug(x.code) === params.id);
    if (!c || !evaluationsOpen()) return notFound("evaluation", "/exams/surveys");
    return html`${pageHead(`Evaluate ${c.name}`, `${c.code} · ${c.faculty || "Faculty to be confirmed"}`, html`<a class="btn" href="#/exams/surveys">Cancel</a>`)}
      <form class="card narrow" data-form="evaluation" data-code="${c.code}" novalidate><div class="card-body">
        <p class="small muted flush">1 means strongly disagree, 5 means strongly agree. You cannot change your answers after sending.</p>
        ${EVAL_QUESTIONS.map((q, i) => html`<fieldset class="rate"><legend>${i + 1}. ${q}</legend><div>${[1, 2, 3, 4, 5].map((n) => html`<label><input type="radio" name="q${i}" value="${n}"><span>${n}</span></label>`)}</div></fieldset>`)}
        ${field("Comments (optional)", "e-comment", html`<textarea class="input" id="e-comment" name="comment" rows="4" maxlength="1000"></textarea>`)}
        <button class="btn btn-primary">Send evaluation</button></div></form>`;
  },
});
FORMS.evaluation = (data, form) => {
  const answers = EVAL_QUESTIONS.map((_, i) => data.get(`q${i}`)), missing = answers.findIndex((a) => !a);
  if (missing >= 0) {
    formError(form, `Answer question ${missing + 1} to continue.`);
    return form.elements[`q${missing}`][0].focus();
  }
  S.evaluations[form.dataset.code] = { at: stamp(), answers: answers.map(Number), comment: data.get("comment").trim() };
  saveState();
  go("/exams/surveys");
  toast("Evaluation sent. Thank you.");
};

/* --------------------------------- finance ------------------------------- */

const financeHead = (active) => html`
  ${pageHead("Finance", `Fee ledger and payments · ${TERM.name}`, html`<button class="btn" data-action="print-statement">Print statement</button><button class="btn btn-primary" data-action="new-voucher">Pay fees</button>`)}
  <div class="grid g-4">
    ${stat({ label: "Current balance", value: FINANCE.balance.toFixed(2), unit: "PKR", ico: "tick", tone: "green", foot: html`${badge("Settled", "green")} no dues` })}
    ${stat({ label: "Total charged", value: money(FINANCE.charged), foot: `Across ${FINANCE.ledgerTotal} ledger entries since 2023` })}
    ${stat({ label: "Total paid", value: money(FINANCE.paid), foot: `${FINANCE.receiptTotal} receipts on record` })}
    ${stat({ label: "Loan / deferment", value: 0, foot: "No active deferment" })}
  </div>
  <div class="mt-24">${tabs([["Fee ledger", "#/finance/ledger"], ["Payments & receipts", "#/finance/payments"]], active)}</div>`;

const ledgerRows = () => LEDGER.filter((l) => (!UI.filter["led-session"] || l.session === UI.filter["led-session"]) && (!UI.filter["led-nature"] || l.nature === UI.filter["led-nature"]));

route("/finance/ledger", {
  title: "Fee ledger", group: "Finance", nav: "ledger",
  page: () => {
    const rows = ledgerRows();
    return html`${financeHead("#/finance/ledger")}
      <div class="card"><div class="toolbar">
          ${filterSelect("led-session", "Session", [["", "All sessions"], "Fall 2023", "Spring 2026", "Fall 2026"])}
          ${filterSelect("led-nature", "Fee type", [["", "All fee types"], ...new Set(LEDGER.map((l) => l.nature))])}
          <div class="grow"></div><button class="btn btn-sm" data-action="csv-ledger"${!rows.length && html` disabled`}>Download CSV</button></div>
        ${rows.length ? table("ledger", [
          { label: "Fee nature", cls: "strong", sort: (l) => l.nature, cell: (l) => l.nature },
          { label: "Session", cell: (l) => l.session },
          { label: "Date", cls: "dim", sort: (l) => l.date, cell: (l) => fmtDate(l.date) },
          { label: "Payment", cls: "r num", sort: (l) => l.paid, cell: (l) => (l.paid ? html`<span class="up">${money(l.paid)}</span>` : "0") },
          { label: "Charge", cls: "r num", sort: (l) => l.charge, cell: (l) => money(-l.charge) },
          { label: "Balance", cls: "r num strong", cell: (l) => money(l.balance) },
        ], rows) : empty("wallet", "No entries match", "The demo only includes Fall 2023 ledger entries.", html`<button class="btn btn-sm" data-action="clear-filters" data-prefix="led-">Clear filters</button>`)}
        <div class="card-foot"><span>Showing ${rows.length} of ${FINANCE.ledgerTotal} entries. The other ${FINANCE.ledgerTotal - LEDGER.length} were not in the data copied from the portal.</span><a class="ml-auto small" href="#/services/requests/new?type=fee">Report a wrong entry →</a></div>
      </div>`;
  },
});
ACTIONS["csv-ledger"] = () => downloadCsv("fee-ledger.csv", [["Fee nature", "Session", "Date", "Payment", "Charge", "Balance"], ...ledgerRows().map((l) => [l.nature, l.session, l.date, l.paid, l.charge, l.balance])]);
ACTIONS["print-statement"] = () => printPage("Fee statement", html`<p>Balance <b>PKR ${FINANCE.balance.toFixed(2)}</b> · Charged ${money(FINANCE.charged)} · Paid ${money(FINANCE.paid)}</p>
  ${printTable(["Fee nature", "Session", "Date", "Payment", "Charge", "Balance"], LEDGER.map((l) => [l.nature, l.session, fmtDate(l.date), money(l.paid), money(-l.charge), money(l.balance)]))}<p>Shows ${LEDGER.length} of ${FINANCE.ledgerTotal} entries.</p>`);

const voucherBadge = (v) => badge(v.status, { Unpaid: "amber", "Under verification": "blue" }[v.status] || "plain");

route("/finance/payments", {
  title: "Payments", group: "Finance", nav: "payments",
  page: () => html`${financeHead("#/finance/payments")}
    ${S.vouchers.length > 0 && html`<div class="card" style="margin-bottom:16px"><div class="card-head"><h3>My vouchers</h3></div>
      ${table("vouchers", [
        { label: "Voucher", cell: (v) => html`<span class="mono strong">${v.id}</span><div class="dim">${v.purpose}</div>` },
        { label: "Created", cls: "dim", cell: (v) => fmtDate(v.at) },
        { label: "Amount", cls: "r num", cell: (v) => money(v.amount) },
        { label: "Status", cell: (v) => html`${voucherBadge(v)}${v.reference && html`<div class="dim">Ref. ${v.reference}</div>`}` },
        { label: "Actions", cls: "r", cell: (v) => html`<div class="row-actions"><button class="btn btn-sm" data-action="print-voucher" data-id="${v.id}">Print</button>${v.status === "Unpaid" && html`<button class="btn btn-sm btn-primary" data-action="pay-voucher" data-id="${v.id}">I have paid</button><button class="btn btn-sm btn-icon" data-action="delete-voucher" data-id="${v.id}" aria-label="Delete voucher ${v.id}">${icon("trash", 15)}</button>`}</div>` },
      ], S.vouchers)}</div>`}
    <div class="card"><div class="toolbar">${badge(`${FINANCE.receiptTotal} receipts`, "blue")}<div class="grow"></div><button class="btn btn-sm" data-action="csv-receipts">Download list</button></div>
      ${table("receipts", [
        { label: "Receipt", sort: (r) => r.no, cell: (r) => html`<span class="mono strong">${r.no}</span>` },
        { label: "Date", cls: "dim", sort: (r) => r.date, cell: (r) => fmtDate(r.date) },
        { label: "Amount", cls: "r num", sort: (r) => r.amount, cell: (r) => money(r.amount) + ".00" },
        { label: "Actions", cls: "r", width: "150px", cell: (r) => html`<div class="row-actions"><button class="btn btn-sm btn-icon" data-action="view-receipt" data-id="${r.no}" aria-label="View receipt ${r.no}">${icon("eye", 15)}</button><button class="btn btn-sm btn-icon" data-action="print-receipt" data-id="${r.no}" aria-label="Print receipt ${r.no}">${icon("print", 15)}</button></div>` },
      ], RECEIPTS)}
      <div class="card-foot"><span>Showing ${RECEIPTS.length} of ${FINANCE.receiptTotal} receipts. The others were not in the data copied from the portal.</span></div></div>
    <div class="mt-16">${callout("Where to pay", "Online transfers must be verified by the accounts office within two working days. Keep your receipt number for follow-up.")}</div>`,
});

const receiptLines = (r) => html`<dl class="dl"><dt>Receipt no.</dt><dd class="mono">${r.no}</dd><dt>Received from</dt><dd>${STUDENT.name} (${STUDENT.reg})</dd><dt>Date</dt><dd>${fmtDate(r.date)}</dd><dt>Amount</dt><dd>PKR ${money(r.amount)}.00</dd></dl>`;
ACTIONS["view-receipt"] = (el) => {
  const r = RECEIPTS.find((x) => x.no === el.dataset.id);
  openDialog(`Receipt ${r.no}`, html`<div class="card-body">${receiptLines(r)}</div><div class="dialog-foot"><button class="btn" data-action="close-dialog">Close</button><button class="btn btn-primary" data-action="print-receipt" data-id="${r.no}">Print</button></div>`);
};
ACTIONS["print-receipt"] = (el) => printPage("Payment receipt", receiptLines(RECEIPTS.find((x) => x.no === el.dataset.id)));
ACTIONS["csv-receipts"] = () => downloadCsv("receipts.csv", [["Receipt", "Date", "Amount"], ...RECEIPTS.map((r) => [r.no, r.date, r.amount])]);

ACTIONS["new-voucher"] = () => openDialog("Create a payment voucher", html`<form data-form="voucher" novalidate><div class="card-body">
  <p class="small muted flush">Your balance is settled. You can still prepare an advance payment. No money moves here: you pay the voucher at the bank or by transfer.</p>
  <div class="mt-16">${field("Purpose", "v-purpose", html`<select class="input" id="v-purpose" name="purpose">${options(["Advance payment", "Tuition Fee", "Examination Fee", "Transcript Fee"])}</select>`)}
  ${field("Amount (PKR)", "v-amount", html`<input class="input" id="v-amount" name="amount" type="number" min="1" step="1" inputmode="numeric">`)}</div></div>
  <div class="dialog-foot"><button type="button" class="btn" data-action="close-dialog">Cancel</button><button class="btn btn-primary">Create voucher</button></div></form>`);
FORMS.voucher = (data, form) => {
  const amount = Number(data.get("amount"));
  if (!Number.isInteger(amount) || amount < 1 || amount > 1e7) return formError(form, "Enter a whole amount between 1 and 10,000,000.", "amount");
  S.vouchers.unshift({ id: nextId("VCH"), purpose: data.get("purpose"), amount, status: "Unpaid", at: stamp() });
  logActivity("Created a payment voucher");
  saveState();
  closeDialog();
  if (parseHash().path === "/finance/payments") render(); else go("/finance/payments");
  toast("Voucher created. Print it and pay at the bank.");
};
const findVoucher = (el) => S.vouchers.find((v) => v.id === el.dataset.id);
ACTIONS["print-voucher"] = (el) => { const v = findVoucher(el); printPage("Payment voucher", html`<dl class="dl"><dt>Voucher no.</dt><dd>${v.id}</dd><dt>Purpose</dt><dd>${v.purpose}</dd><dt>Amount</dt><dd>PKR ${money(v.amount)}.00</dd><dt>Status</dt><dd>${v.status}</dd></dl><p>Demo voucher, not valid for payment.</p>`); };
ACTIONS["pay-voucher"] = (el) => openDialog("Add your payment reference", html`<form data-form="pay" data-id="${el.dataset.id}" novalidate><div class="card-body">
  ${field("Transfer or deposit reference", "p-ref", html`<input class="input" id="p-ref" name="reference" maxlength="40">`)}<p class="small muted flush">The voucher moves to “Under verification”.</p></div>
  <div class="dialog-foot"><button type="button" class="btn" data-action="close-dialog">Cancel</button><button class="btn btn-primary">Submit reference</button></div></form>`);
FORMS.pay = (data, form) => {
  const reference = data.get("reference").trim();
  if (reference.length < 4) return formError(form, "Enter the reference from your bank slip.", "reference");
  closeDialog();
  update(() => Object.assign(findVoucher(form), { status: "Under verification", reference }));
  toast("Reference added.");
};
ACTIONS["delete-voucher"] = (el) => removeWithUndo("vouchers", el.dataset.id, "Voucher deleted");
