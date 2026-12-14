const chat = document.getElementById("chat");
const chatForm = document.getElementById("chat-form");
const input = document.getElementById("input");
const sendButton = document.getElementById("send");
const newChatButton = document.getElementById("new-chat");
const themeToggle = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");
const welcomeBox = document.getElementById("welcome");
const starterChips = document.querySelectorAll(".starter-chip");

let sessionId = crypto.randomUUID();

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  themeLabel.textContent = isDark ? "Light" : "Dark";
}

const savedTheme = localStorage.getItem("chat-theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
  localStorage.setItem("chat-theme", nextTheme);
  applyTheme(nextTheme);
});

function getTimeLabel() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function createMessage(text, who) {
  welcomeBox.classList.add("hidden");

  const row = document.createElement("div");
  row.className = "msg-row msg-row-" + who;

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble msg-" + who;
  bubble.textContent = text;

  const meta = document.createElement("div");
  meta.className = "msg-meta";

  const time = document.createElement("span");
  time.textContent = getTimeLabel();
  meta.appendChild(time);

  if (who === "bot") {
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bubble.textContent);
        copyBtn.textContent = "Copied";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1500);
      } catch {
        copyBtn.textContent = "Failed";
      }
    });
    meta.appendChild(copyBtn);
  }

  row.appendChild(bubble);
  row.appendChild(meta);
  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;

  return bubble;
}

function createThinkingIndicator() {
  const bubble = createMessage("", "bot");
  const dots = document.createElement("div");
  dots.className = "typing-dots";

  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement("span");
    dot.className = "typing-dot";
    dots.appendChild(dot);
  }

  bubble.appendChild(dots);
  return bubble;
}

async function sendMessage(text) {
  const message = text.trim();
  if (!message) return;

  createMessage(message, "user");
  input.value = "";
  sendButton.disabled = true;
  input.disabled = true;

  const replyBubble = createThinkingIndicator();

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message, session_id: sessionId })
    });

    if (!response.ok) {
      throw new Error("Server error " + response.status);
    }

    const data = await response.json();
    replyBubble.textContent = data.answer;
  } catch (error) {
    replyBubble.textContent = "Error: " + error.message;
  } finally {
    sendButton.disabled = false;
    input.disabled = false;
    input.focus();
    chat.scrollTop = chat.scrollHeight;
  }
}

function resetChat() {
  sessionId = crypto.randomUUID();
  const messages = chat.querySelectorAll(".msg-row");
  messages.forEach((msg) => msg.remove());
  welcomeBox.classList.remove("hidden");
  input.value = "";
  input.focus();
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

newChatButton.addEventListener("click", resetChat);

starterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    sendMessage(chip.textContent);
  });
});
