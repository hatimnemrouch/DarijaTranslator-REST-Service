const API_URL = "http://localhost:8080/DarijaTranslator-1.0-SNAPSHOT/api/translate";

const sourceTextEl = document.getElementById("sourceText");
const resultEl = document.getElementById("result");
const translateBtn = document.getElementById("translateBtn");
const usernameEl = document.getElementById("username");
const passwordEl = document.getElementById("password");
const micBtn = document.getElementById("micBtn");

// --- 1. SPEECH-TO-TEXT (Voice Input) ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;

  micBtn.addEventListener("click", () => {
    try {
      recognition.start();
      micBtn.textContent = "🛑 Listening...";
      micBtn.classList.add("btn-recording");
    } catch (e) {
      recognition.stop();
    }
  });

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;
    sourceTextEl.value = spokenText;
    translateText(spokenText);
  };

  recognition.onerror = (event) => {
    resultEl.innerHTML = `<span class='error'>Mic Error: ${event.error} (Make sure Chrome allows mic access)</span>`;
  };

  recognition.onend = () => {
    micBtn.textContent = "🎤 Speak";
    micBtn.classList.remove("btn-recording");
  };
} else {
  micBtn.style.display = "none";
}

// --- 2. CALL REST API ---
async function translateText(text) {
  if (!text || !text.trim()) {
    resultEl.innerHTML = "<span class='error'>Please enter, speak, or select text.</span>";
    return;
  }

  const user = usernameEl.value.trim();
  const pass = passwordEl.value.trim();
  const basicAuth = "Basic " + btoa(`${user}:${pass}`);

  translateBtn.disabled = true;
  translateBtn.textContent = "Translating...";
  resultEl.textContent = "Loading...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": basicAuth
      },
      body: JSON.stringify({ text: text.trim() })
    });

    if (response.status === 401 || response.status === 403) {
      throw new Error("Unauthorized (401/403): Check username/password.");
    }
    if (!response.ok) {
      throw new Error(`Server Error (${response.status})`);
    }

    const data = await response.json();
    resultEl.textContent = data.translation || "No translation returned.";
  } catch (err) {
    resultEl.innerHTML = `<span class='error'>${err.message}</span>`;
  } finally {
    translateBtn.disabled = false;
    translateBtn.textContent = "Translate to Darija";
  }
}

// --- 3. AUTO COPY & PASTE
// A. Fach t-sélectionni b la souris o Side Panel m7lol
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "TEXT_SELECTED" && message.text) {
    sourceTextEl.value = message.text;
    translateText(message.text);
  }
});

// B. Fach y-t7el Side Panel men Right-Click menu
document.addEventListener("DOMContentLoaded", async () => {
  const data = await chrome.storage.local.get(["selectedText"]);
  if (data.selectedText) {
    sourceTextEl.value = data.selectedText;
    translateText(data.selectedText);
    chrome.storage.local.remove(["selectedText"]);
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.selectedText && changes.selectedText.newValue) {
    sourceTextEl.value = changes.selectedText.newValue;
    translateText(changes.selectedText.newValue);
    chrome.storage.local.remove(["selectedText"]);
  }
});

translateBtn.addEventListener("click", () => {
  translateText(sourceTextEl.value);
});