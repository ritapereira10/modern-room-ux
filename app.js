const steps = [
  {
    type: "Briefing",
    title: "A Bank transfer has vanished!",
    copy:
      "FakeBank has reported a missing $2,000 transfer. Power on your lab machine, inspect the account activity, and find out how the money was moved.",
    time: "1 min",
    skill: "Mission context",
    insight: {
      tag: "Did you know?",
      title: "Bank transfer scams are real",
      body:
        "In 2016, Guardian Money reported a couple were tricked into sending £25,000 to a fraudster’s Barclays account after an email account was hijacked.",
      sourceLabel: "Guardian Money, 2016",
      sourceUrl: "https://www.theguardian.com/money/blog/2016/mar/05/scams-fraud-barclays-online-crime-prevent"
    },
    mapLabel: "Start",
    hint: "Power on the lab machine. The target site will load in the browser once the environment is ready.",
    action: { kind: "boot", label: "Power on lab machine", showHint: false },
    success: "Your lab machine is online and FakeBank is loaded. Start with the visible evidence before reaching for tools."
  },
  {
    type: "Observe",
    title: "Spot the suspicious transfer!",
    copy:
      "Before using tools, look at the banking activity. Attackers often leave evidence in plain sight.",
    time: "1 min",
    skill: "Evidence scanning",
    insight: {
      tag: "Glossary",
      title: "Evidence scanning",
      body:
        "Before using tools, analysts look for clues: unusual amounts, strange names, unexpected locations, or activity that breaks the normal pattern."
    },
    mapLabel: "Evidence",
    hint: "The suspicious item is the largest unknown outgoing transfer.",
    action: {
      kind: "choice",
      question: "Which transaction needs investigating?",
      choices: ["RentFood", "Unknown transfer", "Appin Electric"],
      answer: "Unknown transfer"
    },
    success: "Correct. You found the suspicious transfer without touching a terminal yet."
  },
  {
    type: "Tool action",
    title: "Find hidden pages",
    copy:
      "Hidden pages do not always appear in menus. Run a directory scan to check common paths on the site.",
    time: "2 min",
    skill: "Directory discovery",
    insight: {
      tag: "Glossary",
      title: "Directory discovery",
      body:
        "Directory discovery checks common web paths to find pages that are not linked in navigation. Hidden pages are not automatically secure."
    },
    mapLabel: "Scan",
    hint: "Copy the command into the terminal. The useful result starts with a slash.",
    action: {
      kind: "terminal",
      command: "gobuster dir -u https://fakebank.thm -w common.txt",
      result: ["/images", "/assets", "/bank-transfer", "/logout"],
      answer: "/bank-transfer",
      question: "Which hidden route looks useful?"
    },
    success: "Nice. You discovered /bank-transfer. Hidden pages still need proper protection."
  },
  {
    type: "Apply",
    title: "Open the hidden route",
    copy:
      "Use the route you found in the scan results. Copy this route into the browser address bar, then press Enter.",
    time: "1 min",
    skill: "Attack path thinking",
    insight: {
      tag: "Glossary",
      title: "Attack path",
      body:
        "An attack path is the chain from clue to impact. Here it is: suspicious transfer, hidden route, exposed admin panel, reversed payment."
    },
    mapLabel: "Route",
    hint: "Use the hidden route you found in the previous task.",
    action: {
      kind: "address",
      label: "Check address",
      focus: "browser",
      answer: "/bank-transfer",
      showHint: true
    },
    success: "The admin panel opened. Hidden did not mean protected."
  },
  {
    type: "Decision",
    title: "Reverse the transfer",
    copy:
      "Inside this safe lab, use the exposed admin panel to return the money and see the impact.",
    time: "2 min",
    skill: "Impact awareness",
    insight: {
      tag: "Glossary",
      title: "Impact",
      body:
        "Impact is what the weakness allows someone to do. Security teams care about impact because it connects technical issues to real harm."
    },
    mapLabel: "Restore",
    hint: "Choose the unknown transfer account and deposit 2000.",
    action: {
      kind: "admin",
      question: "How much should be deposited back?",
      answer: "2000"
    },
    success: "Transfer reversed. You followed the path from evidence to impact."
  },
  {
    type: "Recap",
    title: "Case closed",
    copy:
      "You found an exposed admin route, restored the missing transfer, and learned why hidden pages still need protection.",
    time: "1 min",
    skill: "Offensive mindset",
    insight: {
      tag: "Glossary",
      title: "Offensive mindset",
      body:
        "Offensive security is about thinking like an attacker in a safe, legal environment so defenders can find and fix weaknesses first."
    },
    mapLabel: "Lesson",
    hint: "Think about the business risk. The hidden page was only the path to the bigger problem.",
    action: {
      kind: "choice",
      question: "What was the core security lesson?",
      choices: [
        "Hidden pages are automatically secure",
        "Exposed admin tools can create real business impact",
        "Terminals are only useful after years of experience"
      ],
      answer: "Exposed admin tools can create real business impact"
    },
    success: "Exactly. Case closed: you reasoned through a cyber incident from clue to impact."
  }
];

const elements = {
  stepCount: document.querySelector("#step-count"),
  xpChip: document.querySelector("#xp-chip"),
  missionMap: document.querySelector("#mission-map"),
  stepType: document.querySelector("#step-type"),
  stepTitle: document.querySelector("#step-title"),
  stepCopy: document.querySelector("#step-copy"),
  coachCard: document.querySelector("#coach-card"),
  actionBox: document.querySelector("#action-box"),
  feedback: document.querySelector("#feedback"),
  hintButton: document.querySelector("#hint-button"),
  primaryButton: document.querySelector("#primary-button"),
  skillStack: document.querySelector("#skill-stack"),
  glossaryModal: document.querySelector("#glossary-modal"),
  modalClose: document.querySelector("#modal-close"),
  glossaryKicker: document.querySelector("#glossary-kicker"),
  glossaryTitle: document.querySelector("#glossary-title"),
  glossaryCopy: document.querySelector("#glossary-copy"),
  glossarySource: document.querySelector("#glossary-source"),
  roomCompleteModal: document.querySelector("#room-complete-modal"),
  xpCount: document.querySelector("#xp-count"),
  continueLearning: document.querySelector("#continue-learning"),
  reviewRoom: document.querySelector("#review-room"),
  statusDot: document.querySelector("#status-dot"),
  statusLabel: document.querySelector("#status-label"),
  powerScreen: document.querySelector("#power-screen"),
  browserWindow: document.querySelector("#browser-window"),
  terminalWindow: document.querySelector("#terminal-window"),
  terminalBody: document.querySelector("#terminal-body"),
  fakebankView: document.querySelector("#fakebank-view"),
  addressBar: document.querySelector("#address-bar"),
  bankBalance: document.querySelector("#bank-balance")
};

let currentStep = 0;
let labPoweredOn = false;
const completed = new Set();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
const requestedTask = Number(
  new URLSearchParams(window.location.search).get("task") || hashParams.get("task")
);
if (Number.isInteger(requestedTask) && requestedTask >= 1 && requestedTask <= steps.length) {
  currentStep = requestedTask - 1;
  for (let index = 0; index < currentStep; index += 1) completed.add(index);
}

elements.modalClose.addEventListener("click", closeGlossary);
elements.glossaryModal.addEventListener("click", (event) => {
  if (event.target === elements.glossaryModal) closeGlossary();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.glossaryModal.hidden) closeGlossary();
  if (event.key === "Escape" && !elements.roomCompleteModal.hidden) closeRoomComplete();
});
elements.continueLearning.addEventListener("click", closeRoomComplete);
elements.reviewRoom.addEventListener("click", closeRoomComplete);
elements.roomCompleteModal.addEventListener("click", (event) => {
  if (event.target === elements.roomCompleteModal) closeRoomComplete();
});
elements.coachCard.addEventListener("scroll", updateScrollAffordance);
window.addEventListener("resize", updateScrollAffordance);

function renderMap() {
  elements.missionMap.innerHTML = "";
  elements.xpChip.textContent = completed.size === steps.length ? "60 XP earned" : "+60 XP";
  elements.xpChip.classList.toggle("earned", completed.size === steps.length);
  steps.forEach((step, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-step";
    const taskLabel = index === steps.length - 1 ? "Recap" : `${index + 1}`;
    const isAvailable = index <= completed.size;
    button.innerHTML = completed.has(index)
      ? `<span class="objective-label"><span class="small-tick">✓</span>${taskLabel}</span>`
      : `<span class="objective-label">${taskLabel}</span>`;
    button.setAttribute("aria-label", index === steps.length - 1 ? "Go to final task" : `Go to task ${index + 1}`);
    if (index === currentStep) button.classList.add("active");
    if (completed.has(index)) button.classList.add("done");
    if (!isAvailable) button.disabled = true;
    button.addEventListener("click", () => {
      if (!isAvailable) return;
      currentStep = index;
      render();
    });
    elements.missionMap.appendChild(button);
  });
}

function pulseCurrentTask() {
  const activeStep = elements.missionMap.querySelector(".map-step.active");
  if (activeStep) restartAnimation(activeStep, "task-attention");
}

function renderSkills() {
  elements.skillStack.innerHTML = "";
  steps.forEach((step, index) => {
    const tip = document.createElement("button");
    tip.type = "button";
    tip.className = "tip-chip";
    const isAvailable = index <= currentStep || completed.has(index);
    tip.disabled = !isAvailable;
    if (index === currentStep) tip.classList.add("active");
    if (completed.has(index)) tip.classList.add("seen");
    tip.textContent = step.insight.title;
    tip.addEventListener("click", () => openGlossary(step.insight));
    elements.skillStack.appendChild(tip);
  });
}

function openGlossary(insight) {
  elements.glossaryKicker.textContent = insight.tag;
  elements.glossaryTitle.textContent = insight.title;
  elements.glossaryCopy.textContent = insight.body;
  if (insight.sourceUrl) {
    elements.glossarySource.hidden = false;
    elements.glossarySource.textContent = insight.sourceLabel || "Source";
    elements.glossarySource.href = insight.sourceUrl;
  } else {
    elements.glossarySource.hidden = true;
    elements.glossarySource.removeAttribute("href");
  }
  elements.glossaryModal.hidden = false;
  elements.modalClose.focus();
}

function closeGlossary() {
  elements.glossaryModal.hidden = true;
}

function closeRoomComplete() {
  elements.roomCompleteModal.hidden = true;
}

function setFocusWindow(target) {
  if (!labPoweredOn && currentStep > 0) bootLab();
  elements.browserWindow.classList.toggle("focused", target === "browser");
  elements.terminalWindow.classList.toggle("focused", target === "terminal");
}

function setAddressBar(value, editable = false) {
  elements.addressBar.value = value;
  elements.addressBar.readOnly = !editable;
  elements.addressBar.classList.toggle("is-editable", editable);
}

function bootLab() {
  labPoweredOn = true;
  elements.powerScreen.classList.add("is-hidden");
  elements.browserWindow.classList.remove("is-hidden");
  elements.terminalWindow.classList.remove("is-hidden");
  restartAnimation(elements.browserWindow, "window-enter");
  restartAnimation(elements.terminalWindow, "window-enter");
  setAddressBar("https://fakebank.thm");
  elements.statusDot.classList.remove("is-off");
  elements.statusLabel.textContent = "Online";
  restartAnimation(elements.statusLabel, "status-pop");
}

function renderAction(step) {
  elements.actionBox.innerHTML = "";
  elements.actionBox.dataset.kind = step.action.kind;
  elements.feedback.className = "feedback";
  elements.feedback.textContent = "";
  elements.primaryButton.textContent = currentStep === steps.length - 1 ? "Finish room" : "Next task";
  elements.primaryButton.classList.remove("cta-pulse");
  elements.addressBar.onkeydown = null;
  elements.addressBar.oninput = null;
  setPrimaryEnabled(true);
  if (step.action.kind !== "address") {
    elements.addressBar.blur();
    elements.addressBar.classList.remove("is-editable");
    elements.addressBar.readOnly = true;
  }

  if (step.action.kind === "boot") {
    elements.primaryButton.textContent = step.action.label;
    elements.primaryButton.classList.add("cta-pulse");
    elements.primaryButton.onclick = () => {
      bootLab();
      completeStep(step);
    };
  }

  if (step.action.kind === "button") {
    elements.primaryButton.textContent = step.action.label;
    elements.primaryButton.onclick = () => completeStep(step);
  }

  if (step.action.kind === "address") {
    setFocusWindow("browser");
    setAddressBar("https://fakebank.thm/", true);
    elements.addressBar.focus();
    elements.addressBar.setSelectionRange(elements.addressBar.value.length, elements.addressBar.value.length);
    elements.primaryButton.textContent = "Next task";
    elements.primaryButton.classList.remove("cta-pulse");
    setPrimaryEnabled(false);
    const checkAddress = () => validateAddressStep(step);
    elements.primaryButton.onclick = null;
    elements.actionBox.innerHTML = `
      <span class="field-label">Copy this into the address bar</span>
      ${copySnippetHtml(step.action.answer, "Copy route")}
    `;
    bindCopySnippets(elements.actionBox, () => {
      elements.addressBar.focus();
      showFeedback("Route copied. Paste it into the browser address bar and press Enter.", "");
    });
    drawAttention(elements.actionBox);
    elements.addressBar.onkeydown = (event) => {
      if (event.key === "Enter" && elements.addressBar.value.trim().length > 0) checkAddress();
    };
  }

  if (step.action.kind === "choice") {
    setPrimaryEnabled(false);
    const label = document.createElement("strong");
    label.className = "field-label";
    label.textContent = step.action.question;
    const grid = document.createElement("div");
    grid.className = "choice-grid";
    step.action.choices.forEach((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-button";
      button.textContent = choice;
      button.addEventListener("click", () => {
        if (choice === step.action.answer) {
          completeStep(step);
        } else {
          showFeedback("That is not the strongest evidence. Look for the unknown high-impact transaction.", "error");
        }
      });
      grid.appendChild(button);
    });
    elements.actionBox.append(label, grid);
    elements.primaryButton.onclick = null;
  }

  if (step.action.kind === "terminal") {
    setFocusWindow("terminal");
    elements.terminalBody.innerHTML = `
      <p>Paste the command at the prompt and press Enter.</p>
      <label class="terminal-prompt" for="terminal-command">
        <span>$</span>
        <input id="terminal-command" autocomplete="off" spellcheck="false" />
      </label>
    `;
    elements.actionBox.innerHTML = `
      <section class="mission-block">
        <span class="field-label">Command to run</span>
        ${copySnippetHtml(step.action.command, "Copy command")}
      </section>
    `;
    const input = elements.terminalBody.querySelector("#terminal-command");
    bindCopySnippets(elements.actionBox, () => {
      input.focus();
      showFeedback("Command copied. Paste it into the terminal and press Enter.", "");
    });
    elements.terminalBody.addEventListener("click", () => input.focus());
    drawAttention(elements.terminalWindow);
    setPrimaryEnabled(false);
    const runCommand = () => runTerminalCommand(input.value, step);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && input.value.trim().length > 0) runCommand();
    });
    input.addEventListener("paste", () => {
      window.setTimeout(() => {
        if (input.value.trim().length > 0) showFeedback("Command pasted. Press Enter to run it.", "");
      }, 0);
    });
    elements.primaryButton.textContent = "Next task";
    elements.primaryButton.onclick = null;
    input.focus();
  }

  if (step.action.kind === "admin") {
    setFocusWindow("browser");
    renderAdminPanel(step);
    setPrimaryEnabled(false);
    elements.actionBox.innerHTML = `
      <span class="field-label">Use FakeBank Admin</span>
      <p class="inline-guidance">Choose the unknown transfer account and deposit 2000.</p>
    `;
    drawAttention(elements.browserWindow);
    elements.primaryButton.textContent = "Next task";
    elements.primaryButton.onclick = null;
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function copySnippetHtml(value, label) {
  const safeValue = escapeHtml(value);
  return `
    <button class="command-snippet copy-snippet" type="button" data-copy="${safeValue}">
      <code>${safeValue}</code>
      <span>${escapeHtml(label)}</span>
    </button>
  `;
}

function bindCopySnippets(container, onCopy = null) {
  container.querySelectorAll("[data-copy]").forEach((snippet) => {
    snippet.addEventListener("click", async () => {
      const value = snippet.dataset.copy || "";
      const copied = await copyText(value, snippet);
      snippet.classList.toggle("is-copied", copied);
      const label = snippet.querySelector("span");
      if (label) label.textContent = copied ? "Copied" : "Select text";
      if (copied && onCopy) onCopy(value);
    });
  });
}

async function copyText(value, snippet) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    const target = snippet.querySelector("code");
    if (!target) return false;
    range.selectNodeContents(target);
    selection.removeAllRanges();
    selection.addRange(range);
    return false;
  }
}

function setPrimaryEnabled(enabled) {
  elements.primaryButton.disabled = !enabled;
}

function runTerminalCommand(value, step) {
  const cleanValue = value.trim().replace(/\s+/g, " ");
  if (cleanValue !== step.action.command) {
    showFeedback("Paste the full scan command into the terminal.", "error");
    return;
  }

  elements.terminalBody.innerHTML = `
    <p><span class="muted">$</span> ${step.action.command}</p>
    ${step.action.result.map((line) => `<p>${line}</p>`).join("")}
  `;
  drawAttention(elements.terminalBody);

  elements.primaryButton.textContent = "Next task";
  setPrimaryEnabled(false);
  elements.primaryButton.onclick = null;
  showFeedback("Scan complete.", "success");
  drawAttention(elements.actionBox);

  window.setTimeout(() => {
    const reveal = document.createElement("section");
    reveal.className = "mission-block revealed-step";
    reveal.innerHTML = `
      <p class="reveal-kicker">Next</p>
      <label class="field-label" for="route-answer">${step.action.question}</label>
      <div class="answer-row">
        <input id="route-answer" autocomplete="off" placeholder="/example-route" />
        <button class="small-button" type="button" disabled>Check</button>
      </div>
    `;
    elements.actionBox.append(reveal);

    const answerInput = reveal.querySelector("input");
    const answerButton = reveal.querySelector("button");
    answerInput.addEventListener("input", () => {
      const hasValue = answerInput.value.trim().length > 0;
      answerButton.disabled = !hasValue;
    });
    answerButton.addEventListener("click", () => validateTextAnswer(answerInput.value, step));
    answerInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && answerInput.value.trim().length > 0) {
        validateTextAnswer(answerInput.value, step);
      }
    });
    showFeedback("Now pick the route that looks useful.", "success");
    drawAttention(reveal);
    scrollCoachToBottom();
    answerInput.focus({ preventScroll: true });
  }, prefersReducedMotion ? 0 : 650);
}

function renderAdminPanel(step = null) {
  setAddressBar("https://fakebank.thm/bank-transfer");
  elements.fakebankView.innerHTML = `
    <header>
      <strong>FakeBank Admin</strong>
      <span>Transfer tools</span>
    </header>
    <div class="admin-panel">
      <label for="account-select">Target account</label>
      <select id="account-select">
        <option>Unknown transfer account</option>
        <option>RentFood</option>
      </select>
      <label for="deposit-preview">Deposit amount</label>
      <input id="deposit-preview" inputmode="numeric" placeholder="Amount in USD" />
      <button class="fakebank-submit" id="fakebank-deposit" type="button" disabled>Deposit</button>
    </div>
  `;
  if (!step) return;

  const input = elements.fakebankView.querySelector("#deposit-preview");
  const button = elements.fakebankView.querySelector("#fakebank-deposit");
  input.addEventListener("input", () => {
    button.disabled = input.value.trim().length === 0;
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && input.value.trim().length > 0) validateTextAnswer(input.value, step);
  });
  button.addEventListener("click", () => validateTextAnswer(input.value, step));
  input.focus();
}

function validateAddressStep(step) {
  const rawValue = elements.addressBar.value.trim();
  const normalized = rawValue
    .replace(/^https?:\/\/fakebank\.thm/i, "")
    .replace(/\/$/, "")
    .toLowerCase();

  if (normalized === step.action.answer) {
    renderAdminPanel();
    drawAttention(elements.fakebankView);
    completeStep(step);
    return;
  }

  showFeedback("Use the hidden route you found: /bank-transfer", "error");
}

function validateTextAnswer(value, step) {
  const cleanValue = value.trim().toLowerCase().replace(/[$,]/g, "");
  const cleanAnswer = step.action.answer.toLowerCase();
  if (cleanValue === cleanAnswer) {
    completeStep(step);
    return;
  }
  showFeedback("Close. Use the evidence in the workspace and try again.", "error");
}

function completeStep(step) {
  if (step.action.focus) setFocusWindow(step.action.focus);
  if (step.action.kind === "admin") {
    elements.fakebankView.insertAdjacentHTML(
      "beforeend",
      `<div class="celebration">Balance restored to $767.78. Incident contained.</div>`
    );
  }
  if (currentStep === steps.length - 1) {
    elements.actionBox.insertAdjacentHTML("beforeend", `
      <div class="case-closed">
        <strong>Case closed</strong>
        <span>60 XP earned</span>
      </div>
    `);
  }
  completed.add(currentStep);
  showFeedback(step.success, "success");
  renderMap();
  renderSkills();
  celebrateTask();
  elements.primaryButton.textContent =
    currentStep === steps.length - 1 ? "Room complete!" : currentStep === steps.length - 2 ? "Final task" : "Next task";
  setPrimaryEnabled(true);
  if (currentStep === steps.length - 1) celebrateRoom();
  elements.primaryButton.onclick = () => {
    if (currentStep === steps.length - 1) {
      currentStep = 0;
      completed.clear();
      resetWorkspace();
    } else {
      currentStep += 1;
    }
    render();
  };
}

function resetWorkspace() {
  closeRoomComplete();
  labPoweredOn = false;
  elements.powerScreen.classList.remove("is-hidden");
  elements.browserWindow.classList.add("is-hidden");
  elements.terminalWindow.classList.add("is-hidden");
  elements.statusDot.classList.add("is-off");
  elements.statusLabel.textContent = "Offline";
  elements.primaryButton.classList.remove("cta-pulse");
  setAddressBar("https://fakebank.thm");
  elements.terminalBody.innerHTML = `
    <p>TryHackMe shell ready.</p>
    <p class="muted">Commands will appear here when a task needs the terminal.</p>
  `;
  elements.fakebankView.innerHTML = `
    <header>
      <strong>FakeBank</strong>
      <span>Personal banking</span>
    </header>
    <div class="balance-card">
      <p>Available balance</p>
      <strong id="bank-balance">-$1,232.22</strong>
    </div>
    <div class="transactions">
      <h3>Recent activity</h3>
      <button class="transaction" type="button"><span>RentFood</span><strong>-$711.14</strong></button>
      <button class="transaction suspicious" type="button"><span>Unknown transfer</span><strong>-$2,000.00</strong></button>
      <button class="transaction" type="button"><span>Appin Electric</span><strong>-$104.17</strong></button>
    </div>
  `;
  elements.bankBalance = document.querySelector("#bank-balance");
}

function showFeedback(message, mode) {
  elements.feedback.textContent = message;
  elements.feedback.className = `feedback ${mode}`;
  scrollCoachToBottom();
}

function scrollCoachToBottom() {
  window.requestAnimationFrame(() => {
    const canScroll = elements.coachCard.scrollHeight > elements.coachCard.clientHeight + 2;
    if (!canScroll) {
      updateScrollAffordance();
      return;
    }
    elements.coachCard.scrollTo({
      top: elements.coachCard.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
    window.setTimeout(updateScrollAffordance, prefersReducedMotion ? 0 : 220);
  });
}

function render() {
  const step = steps[currentStep];
  document.body.dataset.step = String(currentStep + 1);
  if (currentStep > 0 && !labPoweredOn) bootLab();
  elements.stepCount.textContent = `${completed.size}/${steps.length} tasks`;
  elements.stepType.textContent = `${currentStep + 1}`;
  elements.stepTitle.textContent = step.title;
  elements.stepCopy.textContent = step.copy;
  restartAnimation(elements.coachCard, "content-shift");
  elements.hintButton.onclick = () => showFeedback(step.hint, "");
  elements.hintButton.hidden = step.action.showHint === false;
  setFocusWindow(step.action.focus || "");
  renderMap();
  renderSkills();
  renderAction(step);
  pulseCurrentTask();
  requestAnimationFrame(updateScrollAffordance);
}

function updateScrollAffordance() {
  const canScroll = elements.coachCard.scrollHeight > elements.coachCard.clientHeight + 2;
  const atBottom =
    elements.coachCard.scrollTop + elements.coachCard.clientHeight >= elements.coachCard.scrollHeight - 2;
  elements.coachCard.classList.toggle("is-scrollable", canScroll && !atBottom);
}

function restartAnimation(element, className) {
  if (!element || prefersReducedMotion) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function drawAttention(element) {
  restartAnimation(element, "attention-flash");
}

function celebrateTask() {
  const completedStep = elements.missionMap.children[currentStep];
  const nextStep = elements.missionMap.children[currentStep + 1];
  if (completedStep) restartAnimation(completedStep, "task-complete-pop");
  if (nextStep) restartAnimation(nextStep, "task-next-ready");
}

function celebrateRoom() {
  elements.roomCompleteModal.hidden = false;
  animateXp(60);
  launchConfetti(42);
  elements.continueLearning.focus();
}

function animateXp(target) {
  if (prefersReducedMotion) {
    elements.xpCount.textContent = target;
    return;
  }
  const duration = 850;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    elements.xpCount.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  };
  elements.xpCount.textContent = "0";
  requestAnimationFrame(tick);
}

function launchConfetti(count) {
  if (prefersReducedMotion) return;
  for (let index = 0; index < count; index += 1) {
    const confetti = document.createElement("span");
    confetti.className = "confetti";
    confetti.style.left = `${10 + Math.random() * 80}%`;
    confetti.style.setProperty("--fall-x", `${(Math.random() - 0.5) * 220}px`);
    confetti.style.setProperty("--fall-rotate", `${Math.random() * 520}deg`);
    confetti.style.animationDelay = `${Math.random() * 180}ms`;
    elements.roomCompleteModal.appendChild(confetti);
    confetti.addEventListener("animationend", () => confetti.remove());
  }
}

render();
