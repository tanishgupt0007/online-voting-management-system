const API_BASE = "http://localhost:3000";

// protect page
if (sessionStorage.getItem("isLoggedIn") !== "true") {
  window.location.href = "login.html";
}

const currentUser = sessionStorage.getItem("currentUser") || "Guest";

const welcomeUser = document.getElementById("welcomeUser");
const logoutBtn = document.getElementById("logoutBtn");
const electionSelect = document.getElementById("electionSelect");
const electionTitle = document.getElementById("electionTitle");
const candidateList = document.getElementById("candidateList");
const resultsList = document.getElementById("resultsList");

let elections = [];
let currentElectionId = sessionStorage.getItem("selectedElection") || null;

// AI Logo icons for candidates
const candidateIcons = {
  1: "🎯",
  2: "⭐",
  3: "🌟",
  4: "💼",
  5: "🏆",
  6: "💡",
  7: "🚀",
  8: "🎨"
};

document.addEventListener("DOMContentLoaded", () => {
  if (welcomeUser) {
    welcomeUser.textContent = `Logged in as: ${currentUser}`;
  }
  loadElections();
});

// load list of elections (Andhra, Telangana)
async function loadElections() {
  try {
    const res = await fetch(`${API_BASE}/api/elections`);
    const data = await res.json();

    if (!data.success) {
      alert("Failed to load elections.");
      return;
    }

    elections = data.elections;
    electionSelect.innerHTML = "";

    elections.forEach((e) => {
      const option = document.createElement("option");
      option.value = e.id;
      option.textContent = e.name;
      electionSelect.appendChild(option);
    });

    if (!currentElectionId && elections.length > 0) {
      currentElectionId = elections[0].id;
    }
    
    if (currentElectionId) {
      electionSelect.value = currentElectionId;
      loadCandidates();
    }

    electionSelect.addEventListener("change", () => {
      currentElectionId = electionSelect.value;
      loadCandidates();
    });
  } catch (err) {
    console.error(err);
    alert("Error loading elections.");
  }
}

// load candidates for selected election
async function loadCandidates() {
  if (!currentElectionId) return;

  try {
    const res = await fetch(
      `${API_BASE}/api/candidates?electionId=${currentElectionId}`
    );
    const data = await res.json();

    if (!data.success) {
      alert("Failed to load candidates.");
      return;
    }

    electionTitle.textContent = `Candidates – ${data.electionName}`;
    renderCandidates(data.candidates);
  } catch (err) {
    console.error(err);
    alert("Error loading candidates.");
  }
}

function renderCandidates(candidates) {
  if (!candidateList) return;
  candidateList.innerHTML = "";

  candidates.forEach((candidate, index) => {
    const card = document.createElement("div");
    card.className = "candidate-card";

    // Use emoji icons instead of images
    const icon = candidateIcons[index + 1] || "👤";
    const bgColor = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'][index % 5];

    const logoHtml = candidate.logo
      ? `<img src="http://localhost:3000/static/images/${candidate.logo}" alt="${candidate.party}" class="party-logo">`
      : "";

    card.innerHTML = `
      <div class="candidate-ai-logo" style="background: linear-gradient(135deg, ${bgColor}, ${adjustColor(bgColor, -20)});">
        ${icon}
      </div>
      
      <h3>${candidate.name}</h3>
      <div class="candidate-party-section">
        ${logoHtml}
        <span class="candidate-party">${candidate.party}</span>
      </div>

      <p class="candidate-desc">${candidate.description}</p>
      <button class="btn-vote" data-id="${candidate.id}">Vote</button>
    `;

    card.querySelector("button").addEventListener("click", () => handleVote(candidate.id));
    candidateList.appendChild(card);
  });
}

// Helper function to adjust color brightness
function adjustColor(color, amount) {
  const col = color.slice(1);
  const num = parseInt(col, 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
  return "#" + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// vote function — only one vote per election allowed
async function handleVote(candidateId) {
  if (!currentElectionId) return;

  if (!confirm("Are you sure you want to vote in this election?")) return;

  try {
    const res = await fetch(`${API_BASE}/api/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: currentUser,
        electionId: currentElectionId,
        candidateId,
      }),
    });

    const data = await res.json();
    if (!data.success) {
      alert(data.message);
      return;
    }

    alert("Vote recorded! You can now see results.");
  
  } catch (err) {
    console.error(err);
    alert("Error submitting vote.");
  }
}

logoutBtn.addEventListener("click", () => {
  sessionStorage.clear();
  window.location.href = "login.html";
});
