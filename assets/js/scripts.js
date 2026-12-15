/* ==========================================================================
   1. MOBILE NAVIGATION DRAWER SYSTEM
   ========================================================================== */
const menuToggle = document.querySelector(".nav-toggle");
const primaryNavigation = document.querySelector("#primary-nav");

if (menuToggle && primaryNavigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNavigation.classList.remove("open");
  };

  menuToggle.addEventListener("click", () => {
    const isCurrentlyExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isCurrentlyExpanded));
    primaryNavigation.classList.toggle("open");
  });

  // Close drawer when pressing Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryNavigation.classList.contains("open")) {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Close drawer when clicking outside the menu or toggle button
  document.addEventListener("click", (event) => {
    if (
      primaryNavigation.classList.contains("open") &&
      !primaryNavigation.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  // Reset mobile drawer state if viewport is resized back to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768 && primaryNavigation.classList.contains("open")) {
      closeMenu();
    }
  });
}

/* ==========================================================================
   2. TEAM MEMBER PUBLICATIONS AUTO-AGGREGATOR
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  const targetSourceFile = "publications.html";
  
  // Guard clause to prevent unnecessary fetch routines on non-team subpages
  if (!document.querySelector(".profile[data-member-citations]")) return;

  if (window.location.protocol === "file:") {
    console.warn("CORS Warning: fetch() may fail when opening HTML files directly via file://. Use a local server (like Live Server in VS Code).");
  }

  try {
    const response = await fetch(targetSourceFile);
    if (!response.ok) throw new Error(`Could not fetch ${targetSourceFile} (Status: ${response.status})`);
    
    const textData = await response.text();
    const parser = new DOMParser();
    const docSource = parser.parseFromString(textData, "text/html");
    const allPublications = Array.from(docSource.querySelectorAll(".pub-item"));
    
    document.querySelectorAll(".profile[data-member-citations]").forEach(profileCard => {
      const targetListContainer = profileCard.querySelector(".dynamic-pub-target") || profileCard.querySelector(".profile-publications ul");
      if (!targetListContainer) return;
      
      const variations = profileCard.getAttribute("data-member-citations")
        .split("|")
        .map(v => v.trim())
        .filter(Boolean)
        .map(v => v.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"));

      if (variations.length === 0) return;
        
      const matchingExpression = new RegExp(`(?<![\\p{L}\\p{N}_])(${variations.join("|")})(?![\\p{L}\\p{N}_])`, "u");
      const personalPublications = allPublications.filter(pubItem => {
        const authorNode = pubItem.querySelector(".pub-authors");
        return authorNode && matchingExpression.test(authorNode.textContent);
      });
      
      if (personalPublications.length === 0) {
        targetListContainer.innerHTML = `<li class="forthcoming-text" style="list-style: none; font-size: 12px; color: var(--color-text); font-style: italic; margin: 0;">Publications forthcoming</li>`;
      } else {
        targetListContainer.innerHTML = "";
        personalPublications.slice(0, 3).forEach(pub => {
          const originalLink = pub.querySelector(".pub-title a");
          const journalNode = pub.querySelector(".pub-journal");
          if (originalLink) {
            const titleText = originalLink.textContent.trim();
            const journalText = journalNode ? journalNode.textContent.trim() : "";
            const yearMatch = journalText.match(/\b(20\d{2}|19\d{2})\b/);
            const pubYear = yearMatch ? ` (${yearMatch[0]})` : "";
            const listItem = document.createElement("li");
            const anchorElement = document.createElement("a");
            
            anchorElement.href = originalLink.getAttribute("href");
            anchorElement.target = "_blank";
            anchorElement.rel = "noopener noreferrer";
            anchorElement.textContent = `${titleText}${pubYear}`;
            anchorElement.style.color = "inherit";
            
            listItem.appendChild(anchorElement);
            targetListContainer.appendChild(listItem);
          }
        });
      }
    });
  } catch (error) {
    console.error("Aggregation Error:", error);
    document.querySelectorAll(".dynamic-pub-target").forEach(el => {
      el.innerHTML = `<li style="list-style: none; color: red; font-size: 11px;">Error loading publication file. Check browser console.</li>`;
    });
  }
});

/* ==========================================================================
   3. HIGHLIGHT LAB MEMBERS IN AUTHOR LISTS
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  // Add all your lab member name variations here exactly as they are in Excel
  const labMembers = {
  "Baolin Niu": [
    "Baolin Niu",
    "B Niu",
    "B. Niu",
    "Niu Baolin",
    "Niu B",
    "Niu B.",
    "Niu, Baolin",
    "Niu, B",
    "Niu, B."
  ],

  "Claire Levy": [
    "Claire Levy",
    "Claire N Levy",
    "Claire N. Levy",
    "C Levy",
    "C. Levy",
    "C N Levy",
    "C. N. Levy",
    "Levy Claire",
    "Levy C",
    "Levy C.",
    "Levy CN",
    "Levy C N",
    "Levy C.N.",
    "Levy, Claire",
    "Levy, C",
    "Levy, C.",
    "Levy, Claire N",
    "Levy, Claire N.",
    "Levy, C N",
    "Levy, C. N."
  ],

  "Florian Hladik": [
    "Florian Hladik",
    "F Hladik",
    "F. Hladik",
    "Hladik Florian",
    "Hladik F",
    "Hladik F.",
    "Hladik, Florian",
    "Hladik, F",
    "Hladik, F."
  ],

  "German / Germán Gornalusse": [
    "German Gornalusse",
    "Germán Gornalusse",
    "German G Gornalusse",
    "German G. Gornalusse",
    "Germán G Gornalusse",
    "Germán G. Gornalusse",
    "G Gornalusse",
    "G. Gornalusse",
    "GG Gornalusse",
    "G.G. Gornalusse",
    "G G. Gornalusse",
    "G. G Gornalusse",
    "G G Gornalusse",
    "Gornalusse German",
    "Gornalusse Germán",
    "Gornalusse German G",
    "Gornalusse Germán G",
    "Gornalusse German G.",
    "Gornalusse Germán G.",
    "Gornalusse G",
    "Gornalusse G.",
    "Gornalusse GG",
    "Gornalusse G.G.",
    "Gornalusse G G",
    "Gornalusse G. G.",
    "Gornalusse, German",
    "Gornalusse, Germán",
    "Gornalusse, German G",
    "Gornalusse, Germán G",
    "Gornalusse, German G.",
    "Gornalusse, Germán G.",
    "Gornalusse, G",
    "Gornalusse, G.",
    "Gornalusse, GG",
    "Gornalusse, G.G.",
    "Gornalusse, G G",
    "Gornalusse, G. G."
  ],

  "Lucia Vojtech": [
    "Lucia Vojtech",
    "Lucia N Vojtech",
    "Lucia N. Vojtech",
    "L Vojtech",
    "L. Vojtech",
    "L N Vojtech",
    "L. N. Vojtech",
    "Vojtech Lucia",
    "Vojtech Lucia N",
    "Vojtech Lucia N.",
    "Vojtech L",
    "Vojtech L.",
    "Vojtech LN",
    "Vojtech L.N.",
    "Vojtech L N",
    "Vojtech L. N.",
    "Vojtech, Lucia",
    "Vojtech, Lucia N",
    "Vojtech, Lucia N.",
    "Vojtech, L",
    "Vojtech, L.",
    "Vojtech, LN",
    "Vojtech, L.N.",
    "Vojtech, L N",
    "Vojtech, L. N."
  ],

  "Maryam Kalatehjari": [
    "Maryam Kalatehjari",
    "M Kalatehjari",
    "M. Kalatehjari",
    "Kalatehjari Maryam",
    "Kalatehjari M",
    "Kalatehjari M.",
    "Kalatehjari, Maryam",
    "Kalatehjari, M",
    "Kalatehjari, M."
  ],

  "Michelle Asencio": [
    "Michelle Asencio",
    "Michelle A Asencio",
    "Michelle A. Asencio",
    "M Asencio",
    "M. Asencio",
    "M A Asencio",
    "M. A. Asencio",
    "MA Asencio",
    "M.A. Asencio",
    "Asencio Michelle",
    "Asencio Michelle A",
    "Asencio Michelle A.",
    "Asencio M",
    "Asencio M.",
    "Asencio MA",
    "Asencio M.A.",
    "Asencio M A",
    "Asencio M. A.",
    "Asencio, Michelle",
    "Asencio, Michelle A",
    "Asencio, Michelle A.",
    "Asencio, M",
    "Asencio, M.",
    "Asencio, MA",
    "Asencio, M.A.",
    "Asencio, M A",
    "Asencio, M. A."
  ],

  "Nolawit Mulugeta": [
    "Nolawit Mulugeta",
    "Nolawit M Mulugeta",
    "Nolawit M. Mulugeta",
    "N Mulugeta",
    "N. Mulugeta",
    "N M Mulugeta",
    "N. M. Mulugeta",
    "NM Mulugeta",
    "N.M. Mulugeta",
    "Mulugeta Nolawit",
    "Mulugeta Nolawit M",
    "Mulugeta Nolawit M.",
    "Mulugeta N",
    "Mulugeta N.",
    "Mulugeta NM",
    "Mulugeta N.M.",
    "Mulugeta N M",
    "Mulugeta N. M.",
    "Mulugeta, Nolawit",
    "Mulugeta, Nolawit M",
    "Mulugeta, Nolawit M.",
    "Mulugeta, N",
    "Mulugeta, N.",
    "Mulugeta, NM",
    "Mulugeta, N.M.",
    "Mulugeta, N M",
    "Mulugeta, N. M."
  ],

  "Rachel Creighton": [
    "Rachel Creighton",
    "Rachel L Creighton",
    "Rachel L. Creighton",
    "R Creighton",
    "R. Creighton",
    "R L Creighton",
    "R. L. Creighton",
    "RL Creighton",
    "R.L. Creighton",
    "Creighton Rachel",
    "Creighton Rachel L",
    "Creighton Rachel L.",
    "Creighton R",
    "Creighton R.",
    "Creighton RL",
    "Creighton R.L.",
    "Creighton R L",
    "Creighton R. L.",
    "Creighton, Rachel",
    "Creighton, Rachel L",
    "Creighton, Rachel L.",
    "Creighton, R",
    "Creighton, R.",
    "Creighton, RL",
    "Creighton, R.L.",
    "Creighton, R L",
    "Creighton, R. L."
  ],

  "Sean Hughes": [
    "Sean Hughes",
    "Sean M Hughes",
    "Sean M. Hughes",
    "S Hughes",
    "S. Hughes",
    "S M Hughes",
    "S. M. Hughes",
    "SM Hughes",
    "S.M. Hughes",
    "Hughes Sean",
    "Hughes Sean M",
    "Hughes Sean M.",
    "Hughes S",
    "Hughes S.",
    "Hughes SM",
    "Hughes S.M.",
    "Hughes S M",
    "Hughes S. M.",
    "Hughes, Sean",
    "Hughes, Sean M",
    "Hughes, Sean M.",
    "Hughes, S",
    "Hughes, S.",
    "Hughes, SM",
    "Hughes, S.M.",
    "Hughes, S M",
    "Hughes, S. M."
  ],

  "Shahrokh Paktinat": [
    "Shahrokh Paktinat",
    "S Paktinat",
    "S. Paktinat",
    "Paktinat Shahrokh",
    "Paktinat S",
    "Paktinat S.",
    "Paktinat, Shahrokh",
    "Paktinat, S",
    "Paktinat, S."
  ]
};

  // Sort longest-first so fuller names match before shorter substrings
const escapedMembers = Object.values(labMembers)
  .flat()
  .sort((a, b) => b.length - a.length)
  .map(member => member.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"));

  // Single-pass Unicode-aware regex prevents double-wrapping and handles accented letters
  const memberRegex = new RegExp(`(?<![\\p{L}\\p{N}_])(${escapedMembers.join("|")})(?![\\p{L}\\p{N}_])`, "gu");

  // Scan every author list element generated from your Excel sheet
  document.querySelectorAll(".pub-authors").forEach(span => {
    if (span.dataset.highlighted) return;
    span.dataset.highlighted = "true";
    span.innerHTML = span.innerHTML.replace(memberRegex, `<strong class="lab-member">$1</strong>`);
  });
});
