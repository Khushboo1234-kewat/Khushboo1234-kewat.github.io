(() => {
  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  const toastEl = document.getElementById("toast");
  const scrollProgress = document.getElementById("scrollProgress");

  const yearNow = document.getElementById("yearNow");
  if (yearNow) yearNow.textContent = new Date().getFullYear();

  let toastTimer;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  async function copyText(text, label = "Copied to clipboard!") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(label);
    }
  }

  // Theme toggle
  const savedTheme = localStorage.getItem("kk_portfolio_theme") || "dark";
  html.setAttribute("data-theme", savedTheme);
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("kk_portfolio_theme", next);
    });
  }

  // Mobile Menu
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Scroll Progress Bar & Active Nav Scrollspy
  const navAnchors = document.querySelectorAll("#navLinks a");
  const trackedSections = Array.from(navAnchors)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }

    const pos = window.scrollY + 130;
    let currentId = "";
    trackedSections.forEach((sec) => {
      if (pos >= sec.offsetTop) currentId = sec.id;
    });
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal-on-scroll observer
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  // Hero Workbench Tabs
  const wbTabs = document.querySelectorAll(".wb-tab");
  const wbPanels = document.querySelectorAll(".wb-panel");
  wbTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      wbTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      wbPanels.forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      const target = document.getElementById(`wb-${tab.dataset.wb}`);
      if (target) target.classList.add("active");
    });
  });

  // Simulated Pipeline Run in Workbench
  const simulateRunBtn = document.getElementById("simulateRunBtn");
  const runLogOutput = document.getElementById("runLogOutput");
  let runTimers = [];
  if (simulateRunBtn && runLogOutput) {
    simulateRunBtn.addEventListener("click", () => {
      runTimers.forEach(clearTimeout);
      runTimers = [];
      runLogOutput.innerHTML = "";
      simulateRunBtn.disabled = true;
      simulateRunBtn.textContent = "Running...";

      const logs = [
        { t: 0, html: `<span class="c-key">[EventBridge]</span> S3 landing event received (saksham_batch)` },
        { t: 450, html: `<span class="c-key">[Lambda + DDB]</span> Run state locked: <span class="c-str">BRONZE_INGEST_OK</span>` },
        { t: 900, html: `<span class="c-key">[PySpark Glue]</span> Staging quality checks: nulls, normalization, outliers` },
        { t: 1350, html: `<span class="c-key">[Entity Res]</span> Canonical matching: person &harr; household &harr; location` },
        { t: 1800, html: `<span class="c-key">[Step Func]</span> Silver enrichment &amp; intelligence layer completed` },
        { t: 2250, html: `<span class="c-ok">[Athena Gold]</span> Published person_360, household_360, location_360 ✓` }
      ];

      logs.forEach((entry, idx) => {
        const timer = setTimeout(() => {
          const line = document.createElement("div");
          line.className = "code-line";
          line.innerHTML = entry.html;
          runLogOutput.appendChild(line);
          if (idx === logs.length - 1) {
            simulateRunBtn.disabled = false;
            simulateRunBtn.textContent = "Re-run Pipeline";
          }
        }, entry.t);
        runTimers.push(timer);
      });
    });
  }

  // Interactive Pipeline Architecture Data
  const pipelineStages = {
    ingest: {
      title: "01. Raw Ingestion → Bronze Layer",
      badge: "Amazon S3 • EventBridge • Lambda • DynamoDB",
      summary:
        "Ingests multi-source raw datasets (including Saksham data) into Amazon S3 landing zones. EventBridge triggers AWS Lambda functions that register run metadata and state tracking inside DynamoDB before writing immutable Bronze partitions.",
      tags: ["Amazon S3", "EventBridge", "AWS Lambda", "DynamoDB State Tracking", "Apache Airflow (Local)"]
    },
    staging: {
      title: "02. Staging & Data Quality Preprocessing",
      badge: "PySpark • AWS Glue • Docker",
      summary:
        "Standardizes schemas and executes automated data-quality preparation: null handling, field normalization, outlier handling, and type conformance across local Docker/Airflow pipelines and AWS Glue PySpark jobs.",
      tags: ["PySpark", "AWS Glue", "Null Handling", "Normalization", "Outliers", "Docker"]
    },
    dedup: {
      title: "03. Deduplication & Canonical Entity Resolution",
      badge: "Entity Matching • Identity Resolution",
      summary:
        "Performs record deduplication and entity matching across person, household, and location records to establish canonical identifiers and eliminate fragmented duplicates.",
      tags: ["Deduplication", "Entity Matching", "Canonical IDs", "PySpark", "Validation"]
    },
    silver: {
      title: "04. Silver Prepare, Enrichment & Intelligence Processing",
      badge: "AWS Step Functions • CloudWatch",
      summary:
        "Orchestrates multi-step Silver enrichment and intelligence processing workflows via AWS Step Functions, generating derived attributes, household relationships, and monitoring logs in CloudWatch.",
      tags: ["AWS Step Functions", "Silver Layer", "Enrichment", "CloudWatch", "Architecture Docs"]
    },
    gold: {
      title: "05. Gold 360 Publishing & Backend APIs",
      badge: "Athena • Flask / Django REST APIs",
      summary:
        "Publishes analytics-ready Gold datasets—person_360, household_360, location_360, household membership, and explainability datasets—validated via Amazon Athena and served through backend APIs to client products and AI Calling.",
      tags: ["person_360", "household_360", "location_360", "Amazon Athena", "REST APIs", "AI Calling"]
    }
  };

  const detailCard = document.getElementById("pipelineDetailCard");
  const stageButtons = document.querySelectorAll(".stage-node");

  function renderStage(stageKey) {
    const data = pipelineStages[stageKey];
    if (!data || !detailCard) return;
    detailCard.innerHTML = `
      <div class="pipeline-detail-top">
        <h3>${data.title}</h3>
        <span class="duration-pill">${data.badge}</span>
      </div>
      <p>${data.summary}</p>
      <div class="tag-row">
        ${data.tags.map((t) => `<span>${t}</span>`).join("")}
      </div>
    `;
  }

  stageButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      stageButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderStage(btn.dataset.stage);
    });
  });
  renderStage("ingest");

  // Interactive API Contract Explorer (Illustrative Architectural Schema)
  const apiEndpoints = {
    person: {
      url: "GET https://api.uiie-platform.internal/v1/intelligence/person-360?id=CAN-88412",
      status: "200 OK • 38ms",
      payload: {
        schema_note: "Illustrative architectural schema based on UIIE Gold 360 datasets",
        canonical_person_id: "CAN-88412",
        layer: "gold.person_360",
        household_id: "HH-20914",
        location_id: "LOC-400031",
        data_quality: {
          normalized: true,
          deduplicated: true,
          validation_engine: "Amazon Athena"
        },
        explainability_ref: "EXP-88412-V2"
      }
    },
    household: {
      url: "GET https://api.uiie-platform.internal/v1/intelligence/household-360?id=HH-20914",
      status: "200 OK • 44ms",
      payload: {
        schema_note: "Illustrative architectural schema for household_360 & membership",
        household_id: "HH-20914",
        layer: "gold.household_360",
        member_count: 4,
        membership_table: "gold.household_membership",
        location_360_ref: "LOC-400031",
        enrichment_status: "SILVER_ENRICHED"
      }
    },
    trigger: {
      url: "POST https://api.uiie-platform.internal/v1/pipelines/aws-glue/trigger",
      status: "202 Accepted • 51ms",
      payload: {
        schema_note: "Illustrative AWS EventBridge / Step Functions / DynamoDB trigger flow",
        execution_id: "sfn-uiie-2026-batch-09",
        orchestrator: "AWS Step Functions + Glue (PySpark)",
        state_tracker: "DynamoDB (uiie_pipeline_state)",
        stages: ["bronze", "staging", "entity_resolution", "silver_enrichment", "gold_360"],
        status: "RUNNING"
      }
    },
    aicall: {
      url: "GET https://api.uiie-platform.internal/v1/ai-calling/context?entity=CAN-88412",
      status: "200 OK • 29ms",
      payload: {
        schema_note: "Illustrative backend API response serving AI Calling workflow",
        service: "backend-data-platform-api",
        consumer: "ai_calling_agent",
        verified_source: "gold.person_360",
        explainability_ready: true,
        latency_sla_ms: 50
      }
    }
  };

  let activeEndpointKey = "person";
  const apiUrlBar = document.getElementById("apiUrlBar");
  const apiStatusPill = document.getElementById("apiStatusPill");
  const apiJsonOutput = document.getElementById("apiJsonOutput");
  const apiEpBtns = document.querySelectorAll(".api-ep-btn");
  const sendApiRequestBtn = document.getElementById("sendApiRequestBtn");

  function renderEndpoint(key) {
    const ep = apiEndpoints[key];
    if (!ep) return;
    activeEndpointKey = key;
    if (apiUrlBar) apiUrlBar.textContent = ep.url;
    if (apiStatusPill) apiStatusPill.textContent = ep.status;
    if (apiJsonOutput) apiJsonOutput.textContent = JSON.stringify(ep.payload, null, 2);
  }

  apiEpBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      apiEpBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderEndpoint(btn.dataset.ep);
    });
  });

  if (sendApiRequestBtn) {
    sendApiRequestBtn.addEventListener("click", () => {
      if (apiStatusPill) apiStatusPill.textContent = "Fetching...";
      setTimeout(() => {
        renderEndpoint(activeEndpointKey);
        showToast("Simulated API response received");
      }, 220);
    });
  }
  renderEndpoint("person");

  // Project Filter Tabs
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        card.classList.toggle("hidden", !(filter === "all" || categories.includes(filter)));
      });
    });
  });

  // Case Study Modal
  const caseStudies = {
    uiie: {
      kicker: "Sapio Analytics • Flagship Data Platform",
      title: "UIIE / Central Intelligence Data Platform",
      points: [
        "<strong>Problem:</strong> Multi-source raw inputs (including Saksham data) contained nulls, formatting inconsistencies, outliers, and duplicate person/household records.",
        "<strong>Architecture:</strong> Built automated local pipelines (Python, PySpark, Apache Airflow, Docker) and serverless AWS pipelines (S3, EventBridge, Lambda, Step Functions, AWS Glue PySpark, DynamoDB state tracking, Athena validation).",
        "<strong>Pipeline Stages:</strong> Raw → Bronze → Staging → Deduplication / Entity Resolution → Silver Prepare / Enrichment / Intelligence → Gold 360 publishing.",
        "<strong>Outputs &amp; Impact:</strong> Delivered <code>person_360</code>, <code>household_360</code>, <code>location_360</code>, household membership, and explainability datasets, served via backend REST APIs to client products and AI Calling."
      ]
    },
    autoinsight: {
      kicker: "Full-Stack MLOps • Live on Vercel",
      title: "AutoInsight ML Engine v3.0",
      points: [
        "<strong>Goal:</strong> Enable technical and non-technical users to upload datasets and run end-to-end machine learning without writing boilerplate code.",
        "<strong>Stack:</strong> FastAPI 3.0 backend, React 18 frontend, MongoDB persistence, Optuna hyperparameter optimization, and scikit-learn modeling.",
        "<strong>Capabilities:</strong> Smart dataset analyzer, automatic task detection, feature engineering, one-click model training, and prediction explainability."
      ]
    },
    fieldforce: {
      kicker: "Full-Stack Operations • Live on GitHub Pages",
      title: "Field Force Management System",
      points: [
        "<strong>Goal:</strong> Production-grade task and visit management platform for distributed field operations teams.",
        "<strong>Stack:</strong> Django REST Framework backend paired with React + TypeScript frontend.",
        "<strong>Security &amp; Analytics:</strong> 5-tier Role-Based Access Control (Admin, Regional Manager, Team Lead, Field Agent, Auditor) and real-time operational dashboards."
      ]
    },
    nyaya: {
      kicker: "AI & LegalTech • 5 Stars on GitHub",
      title: "Nyaya Shield (LegalBot)",
      points: [
        "<strong>Goal:</strong> Make Indian legal knowledge (IPC, CrPC, IT Act) accessible to citizens in plain language.",
        "<strong>Stack:</strong> Python, Flask backend, PostgreSQL database, NLP model, and JWT authentication.",
        "<strong>Features:</strong> Secure user registration/login and contextual natural-language responses to legal queries."
      ]
    }
  };

  const caseModal = document.getElementById("caseModal");
  const caseModalKicker = document.getElementById("caseModalKicker");
  const caseModalTitle = document.getElementById("caseModalTitle");
  const caseModalBody = document.getElementById("caseModalBody");
  const closeCaseModal = document.getElementById("closeCaseModal");

  document.querySelectorAll(".case-study-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = caseStudies[btn.dataset.case];
      if (!data || !caseModal) return;
      caseModalKicker.textContent = data.kicker;
      caseModalTitle.textContent = data.title;
      caseModalBody.innerHTML = `<ul>${data.points.map((p) => `<li>${p}</li>`).join("")}</ul>`;
      caseModal.hidden = false;
      caseModal.setAttribute("aria-hidden", "false");
    });
  });

  function closeCase() {
    if (!caseModal) return;
    caseModal.hidden = true;
    caseModal.setAttribute("aria-hidden", "true");
  }
  if (closeCaseModal) closeCaseModal.addEventListener("click", closeCase);
  if (caseModal) caseModal.addEventListener("click", (e) => { if (e.target === caseModal) closeCase(); });

  // Copy buttons
  document.querySelectorAll(".copy-mini-btn, .copy-mini-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      if (value) copyText(value, `Copied ${value}`);
    });
  });

  // Contact form mailto composer
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Khushboo,\n\n${message}\n\nFrom: ${name} (${email})`);
      window.location.href = `mailto:kewatkhushboo790@gmail.com?subject=${subject}&body=${body}`;
      showToast("Opening your email client...");
    });
  }

  // Share Modal
  const shareModal = document.getElementById("shareModal");
  const closeShareModal = document.getElementById("closeShareModal");
  const shareUrlInput = document.getElementById("shareUrlInput");
  const sharePitchText = document.getElementById("sharePitchText");
  const copyUrlBtn = document.getElementById("copyUrlBtn");
  const copyPitchBtn = document.getElementById("copyPitchBtn");
  const shareWhatsAppLink = document.getElementById("shareWhatsAppLink");
  const shareLinkedInLink = document.getElementById("shareLinkedInLink");
  const shareEmailLink = document.getElementById("shareEmailLink");

  function buildShareData() {
    const currentUrl =
      window.location.protocol === "file:"
        ? "https://github.com/Khushboo1234-kewat"
        : window.location.href;
    const pitch = [
      "Hi! Sharing my Backend & Data Engineering portfolio:",
      `Portfolio: ${currentUrl}`,
      "GitHub: https://github.com/Khushboo1234-kewat",
      "LinkedIn: https://www.linkedin.com/in/khushboo-kewat-91h",
      "",
      "Highlights: 8 months at Sapio Analytics (Python, PySpark, AWS Glue/Lambda/Step Functions/S3/DynamoDB/Athena, Airflow, Docker, REST APIs) + live full-stack ML & ops projects."
    ].join("\n");
    return { currentUrl, pitch };
  }

  function openShareModal() {
    if (!shareModal) return;
    const { currentUrl, pitch } = buildShareData();
    if (shareUrlInput) shareUrlInput.value = currentUrl;
    if (sharePitchText) sharePitchText.value = pitch;
    if (shareWhatsAppLink) shareWhatsAppLink.href = `https://wa.me/?text=${encodeURIComponent(pitch)}`;
    if (shareLinkedInLink) shareLinkedInLink.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;
    if (shareEmailLink) {
      shareEmailLink.href = `mailto:?subject=${encodeURIComponent("Khushboo Kewat — Backend & Data Engineer Portfolio")}&body=${encodeURIComponent(pitch)}`;
    }
    shareModal.hidden = false;
    shareModal.setAttribute("aria-hidden", "false");
  }

  function closeShare() {
    if (!shareModal) return;
    shareModal.hidden = true;
    shareModal.setAttribute("aria-hidden", "true");
  }

  ["openShareModalNav", "openShareModalHero", "openShareModalContact"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", async () => {
      if (navigator.share && window.location.protocol !== "file:") {
        const { currentUrl, pitch } = buildShareData();
        try {
          await navigator.share({ title: "Khushboo Kewat — Backend & Data Engineer Portfolio", text: pitch, url: currentUrl });
          return;
        } catch {
          // Fall back to Share Modal
        }
      }
      openShareModal();
    });
  });

  if (closeShareModal) closeShareModal.addEventListener("click", closeShare);
  if (shareModal) shareModal.addEventListener("click", (e) => { if (e.target === shareModal) closeShare(); });
  if (copyUrlBtn && shareUrlInput) copyUrlBtn.addEventListener("click", () => copyText(shareUrlInput.value, "Portfolio link copied!"));
  if (copyPitchBtn && sharePitchText) copyPitchBtn.addEventListener("click", () => copyText(sharePitchText.value, "Intro message copied!"));

  // Command Palette (Ctrl+K / Cmd+K)
  const cmdModal = document.getElementById("cmdModal");
  const cmdInput = document.getElementById("cmdInput");
  const cmdList = document.getElementById("cmdList");
  const openCmdPalette = document.getElementById("openCmdPalette");
  const closeCmdModal = document.getElementById("closeCmdModal");

  const cmdActions = [
    { label: "Inspect AWS & PySpark Architecture", tag: "#architecture", run: () => { location.hash = "#architecture"; } },
    { label: "Try Data Serving API Explorer", tag: "#api-explorer", run: () => { location.hash = "#api-explorer"; } },
    { label: "View Sapio Analytics Experience", tag: "#experience", run: () => { location.hash = "#experience"; } },
    { label: "Browse Featured Projects", tag: "#projects", run: () => { location.hash = "#projects"; } },
    { label: "View College Capstone Projects", tag: "#capstone", run: () => { location.hash = "#capstone"; } },
    { label: "Explore Technical Skills", tag: "#skills", run: () => { location.hash = "#skills"; } },
    { label: "Download Resume PDF", tag: "PDF", run: () => { window.open("./assets/Khushboo_Kewat_Resume.pdf", "_blank"); } },
    { label: "Share Portfolio & Copy Intro", tag: "Action", run: () => openShareModal() },
    { label: "Copy Email (kewatkhushboo790@gmail.com)", tag: "Copy", run: () => copyText("kewatkhushboo790@gmail.com", "Email copied!") },
    { label: "Toggle Dark / Light Theme", tag: "Theme", run: () => themeToggle && themeToggle.click() }
  ];

  function renderCommands(query = "") {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    const filtered = cmdActions.filter((a) => a.label.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q));
    cmdList.innerHTML = "";
    filtered.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item";
      btn.innerHTML = `<span>${item.label}</span><span>${item.tag}</span>`;
      btn.addEventListener("click", () => {
        closeCmd();
        item.run();
      });
      cmdList.appendChild(btn);
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    cmdModal.setAttribute("aria-hidden", "false");
    if (cmdInput) {
      cmdInput.value = "";
      renderCommands("");
      setTimeout(() => cmdInput.focus(), 30);
    }
  }

  function closeCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = true;
    cmdModal.setAttribute("aria-hidden", "true");
  }

  if (openCmdPalette) openCmdPalette.addEventListener("click", openCmd);
  if (closeCmdModal) closeCmdModal.addEventListener("click", closeCmd);
  if (cmdModal) cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) closeCmd(); });
  if (cmdInput) cmdInput.addEventListener("input", () => renderCommands(cmdInput.value));

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && cmdModal.hidden) openCmd(); else closeCmd();
    }
    if (e.key === "Escape") {
      closeShare();
      closeCase();
      closeCmd();
    }
  });
})();
