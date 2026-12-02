const usernameInput = document.getElementById("usernameInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");
const loaderText = document.getElementById("loaderText");
const resultContainer = document.getElementById("resultContainer");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const dateTime = document.getElementById("dateTime");

let latestRequestId = 0;
let activeController = null;
let copyFeedbackTimer = 0;

document.addEventListener("DOMContentLoaded", () => {
    usernameInput.focus();
    loadHistory();
    updateDateTime();

    setInterval(updateDateTime, 1000);
});

searchBtn.addEventListener("click", searchProfile);

usernameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchProfile();
    }
});

clearHistoryBtn.addEventListener("click", () => {
    try { localStorage.removeItem("githubHistory"); } catch { return; }
    loadHistory();
});

function updateDateTime() {
    const now = new Date();

    dateTime.textContent =
        now.toLocaleDateString() +
        " | " +
        now.toLocaleTimeString();
}

function sanitizeHttpUrl(rawUrl) {
    if (typeof rawUrl !== "string") return null;
    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
            return parsed.href;
        }
    } catch {
        return null;
    }
    return null;
}

async function searchProfile() {
    const username = usernameInput.value.trim();

    if (activeController) {
        activeController.abort();
        activeController = null;
    }

    const requestId = ++latestRequestId;

    if (!username) {
        toggleLoading(false);
        showError("Please enter a GitHub username.");
        return;
    }

    const controller = new AbortController();
    activeController = controller;
    toggleLoading(true, username);

    try {
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`,
            { signal: controller.signal }
        );

        if (requestId !== latestRequestId) return;

        if (response.status === 404) {
            throw new Error("User not found.");
        }

        if (!response.ok) {
            throw new Error("GitHub API error.");
        }

        const data = await response.json();
        if (requestId !== latestRequestId) return;

        renderProfile(data);
        saveHistory(username);
    } catch (error) {
        if (error && error.name === "AbortError") return;
        if (requestId !== latestRequestId) return;

        if (error && error.message === "Failed to fetch") {
            showError("Network connection failed.");
        } else {
            showError(error && error.message ? error.message : "Something went wrong.");
        }
    } finally {
        if (activeController === controller) {
            activeController = null;
        }
        if (requestId === latestRequestId) {
            toggleLoading(false);
        }
    }
}

function toggleLoading(isLoading, username = "") {
    loader.classList.toggle("hidden", !isLoading);
    if (loaderText) {
        loaderText.textContent = isLoading && username
            ? `Fetching @${username} from GitHub...`
            : "Fetching GitHub profile...";
    }

    searchBtn.setAttribute("aria-busy", String(isLoading));
    searchBtn.textContent = isLoading ? "Search again" : "Search";
    resultContainer.setAttribute("aria-busy", String(isLoading));
    if (isLoading) {
        if (copyFeedbackTimer) {
            clearTimeout(copyFeedbackTimer);
            copyFeedbackTimer = 0;
        }
        resultContainer.replaceChildren();
    }
}

function createStatBox(value, label) {
    const stat = document.createElement("div");
    stat.className = "stat";

    const h3 = document.createElement("h3");
    h3.textContent = String(value ?? 0);

    const p = document.createElement("p");
    p.textContent = label;

    stat.append(h3, p);
    return stat;
}

function renderProfile(user) {
    const card = document.createElement("div");
    card.className = "profile-card";

    const top = document.createElement("div");
    top.className = "profile-top";

    const safeAvatarUrl = sanitizeHttpUrl(user.avatar_url);
    if (safeAvatarUrl) {
        const avatar = document.createElement("img");
        avatar.src = safeAvatarUrl;
        avatar.alt = user.login ? `${user.login} avatar` : "GitHub avatar";
        top.appendChild(avatar);
    }

    const info = document.createElement("div");
    info.className = "profile-info";

    const nameEl = document.createElement("h2");
    nameEl.textContent = user.name || "No Name Available";

    const loginEl = document.createElement("p");
    loginEl.textContent = `@${user.login || ""}`;

    const bioEl = document.createElement("p");
    bioEl.textContent = user.bio || "No bio available.";

    const locationEl = document.createElement("p");
    locationEl.textContent = `Location: ${user.location || "Not Available"}`;

    const joinedEl = document.createElement("p");
    const joinedDate = user.created_at ? new Date(user.created_at) : null;
    const joinedLabel = joinedDate && !Number.isNaN(joinedDate.getTime())
        ? joinedDate.toLocaleDateString()
        : "Not Available";
    joinedEl.textContent = `Joined: ${joinedLabel}`;

    const stats = document.createElement("div");
    stats.className = "stats";
    stats.append(
        createStatBox(user.followers, "Followers"),
        createStatBox(user.following, "Following"),
        createStatBox(user.public_repos, "Repositories")
    );

    const buttons = document.createElement("div");
    buttons.className = "buttons";

    const safeProfileUrl = sanitizeHttpUrl(user.html_url);
    if (safeProfileUrl) {
        const profileLink = document.createElement("a");
        profileLink.href = safeProfileUrl;
        profileLink.target = "_blank";
        profileLink.rel = "noopener noreferrer";
        profileLink.className = "btn";
        profileLink.textContent = "Open GitHub Profile";
        buttons.appendChild(profileLink);

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn btn-copy";
        copyBtn.setAttribute("aria-live", "polite");
        copyBtn.textContent = "Copy Profile URL";
        copyBtn.addEventListener("click", () => copyProfileUrl(safeProfileUrl, copyBtn));
        buttons.appendChild(copyBtn);
    }

    info.append(nameEl, loginEl, bioEl, locationEl, joinedEl, stats, buttons);
    top.appendChild(info);
    card.appendChild(top);

    resultContainer.replaceChildren(card);
}

function showError(message) {
    const errorCard = document.createElement("div");
    errorCard.className = "error-card";
    errorCard.setAttribute("role", "alert");

    const title = document.createElement("h3");
    title.textContent = "Error";

    const text = document.createElement("p");
    text.textContent = message;

    errorCard.append(title, text);
    resultContainer.replaceChildren(errorCard);
}

async function copyProfileUrl(url, button) {
    if (!button || button.disabled) return;
    button.disabled = true;

    if (copyFeedbackTimer) {
        clearTimeout(copyFeedbackTimer);
        copyFeedbackTimer = 0;
    }

    try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
            throw new Error("Clipboard API unavailable");
        }
        await navigator.clipboard.writeText(url);
        button.textContent = "Copied!";
        button.classList.add("copied");
    } catch {
        button.classList.remove("copied");
        button.textContent = "Copy unavailable — open profile";
    }

    button.disabled = false;
    if (!button.isConnected) return;
    copyFeedbackTimer = setTimeout(() => {
        if (button.isConnected) {
            button.textContent = "Copy Profile URL";
            button.classList.remove("copied");
        }
        copyFeedbackTimer = 0;
    }, 2500);
}

function readHistory() {
    try {
        const parsed = JSON.parse(localStorage.getItem("githubHistory"));
        return Array.isArray(parsed) ? parsed.filter(item => typeof item === "string") : [];
    } catch {
        return [];
    }
}

function saveHistory(username) {
    let history = readHistory();

    history = history.filter(item => item.toLowerCase() !== username.toLowerCase());
    history.unshift(username);
    history = history.slice(0, 5);

    try { localStorage.setItem("githubHistory", JSON.stringify(history)); } catch { return; }
    loadHistory();
}

function loadHistory() {
    const history = readHistory();
    historyList.replaceChildren();
    clearHistoryBtn.disabled = history.length === 0;

    history.forEach(username => {
        const li = document.createElement("li");
        li.textContent = username;
        li.tabIndex = 0;
        li.setAttribute("role", "button");
        li.setAttribute("aria-label", `Search for ${username}`);

        li.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                li.click();
            }
        });

        li.addEventListener("click", () => {
            usernameInput.value = username;
            searchProfile();
        });

        historyList.appendChild(li);
    });
}


// Interactive lighting and click energy; decorative and independent of app state.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const cards = document.querySelectorAll('.input-card, .stats-panel, .profile-card, .service-card, .team-card, .card');
  const wire = card => {
    if (card.dataset.lightWired) return;
    card.dataset.lightWired = 'true';
    card.classList.add('interactive-light');
    card.addEventListener('pointermove', e => {
      if (motion.matches || !fine.matches) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--light-x', `${e.clientX-r.left}px`);
      card.style.setProperty('--light-y', `${e.clientY-r.top}px`);
    }, {passive:true});
  };
  cards.forEach(wire);
  const result = document.getElementById('resultContainer');
  if (result) new MutationObserver(() => result.querySelectorAll('.profile-card').forEach(wire)).observe(result,{childList:true});
  document.addEventListener('click', e => {
    if (motion.matches || !e.target.closest('button, .btn')) return;
    const rect=e.target.closest('button, .btn').getBoundingClientRect();
    const ring=document.createElement('span');
    ring.className='energy-ring'; ring.setAttribute('aria-hidden','true');
    ring.style.left=`${e.detail ? e.clientX : rect.left+rect.width/2}px`;
    ring.style.top=`${e.detail ? e.clientY : rect.top+rect.height/2}px`;
    document.body.append(ring);
    setTimeout(()=>ring.remove(),650);
  });
  const sync = () => document.documentElement.classList.toggle('effects-paused',document.hidden);
  document.addEventListener('visibilitychange',sync); sync();
})();
