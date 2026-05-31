const API_BASE = "http://localhost:3000";

// Protect page
if (sessionStorage.getItem("isLoggedIn") !== "true") {
  window.location.href = "login.html";
}

const currentUser = sessionStorage.getItem("currentUser") || "Guest";
const welcomeUser = document.getElementById("welcomeUser");
const logoutBtn = document.getElementById("logoutBtn");
const electionsGrid = document.getElementById("electionsGrid");

document.addEventListener("DOMContentLoaded", () => {
  if (welcomeUser) {
    welcomeUser.textContent = `Welcome, ${currentUser}!`;
  }
  loadElections();
});

// Load elections
async function loadElections() {
  try {
    const res = await fetch(`${API_BASE}/api/elections`);
    const data = await res.json();

    if (!data.success) {
      alert("Failed to load elections.");
      return;
    }

    displayElections(data.elections);
  } catch (err) {
    console.error(err);
    alert("Error loading elections.");
  }
}

// Display elections as cards
function displayElections(elections) {
  electionsGrid.innerHTML = "";

  elections.forEach((election) => {
    const card = document.createElement("div");
    card.className = "election-card";
    card.innerHTML = `
      <div class="election-icon">📋</div>
      <h2>${election.name}</h2>
      <p>Click to proceed to voting</p>
      <button class="btn-election">Vote Now</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      sessionStorage.setItem("selectedElection", election.id);
      window.location.href = "index.html";
    });

    electionsGrid.appendChild(card);
  });
}

// Logout
logoutBtn.addEventListener("click", () => {
  sessionStorage.clear();
  window.location.href = "login.html";
});
