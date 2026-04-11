const messagesDiv = document.getElementById("messages");
const input = document.getElementById("input");

let currentChat = [];

function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.innerText = text;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
  return div;
}

async function sendMessage(prompt) {
  const model = document.getElementById("model").value;

  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      stream: true
    })
  });

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  let assistantDiv = addMessage("assistant", "");

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n");

    for (let line of lines) {
      if (!line.trim()) continue;
      try {
        const json = JSON.parse(line);
        assistantDiv.innerText += json.response || "";
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
      } catch {}
    }
  }
}

input.addEventListener("keypress", async (e) => {
  if (e.key === "Enter") {
    const text = input.value.trim();
    if (!text) return;

    addMessage("user", text);
    input.value = "";

    await sendMessage(text);
  }
});

function newChat() {
  messagesDiv.innerHTML = "";
}