const form = document.querySelector("#pitch");
const send = form.querySelector("button");
const topic = form.elements.topic;
const notes = form.elements.notes;
const notice = document.querySelector("#notice");
const receipt = document.querySelector("#receipt");
const compose = document.querySelector("#compose");
const endpoint = "https://video-desk-0c277195.mixedchub2.chatgpt.site/ideas";
let pending = null;
send.disabled = false;
topic.addEventListener("input", () => topic.setCustomValidity(""));
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (send.disabled) return;
  const pitch = topic.value.trim();
  if (!pitch) {
    topic.setCustomValidity("Add a topic first.");
    topic.reportValidity();
    return;
  }
  const detail = notes.value.trim();
  if (!pending || pending.topic !== pitch || pending.notes !== detail) {
    const reverseTime = String(9999999999999 - Date.now()).padStart(13,"0");
    pending = {id:reverseTime + "-" + crypto.randomUUID(),topic:pitch,notes:detail,website:form.elements.website.value};
  }
  send.disabled = true;
  send.textContent = "Sending…";
  topic.readOnly = notes.readOnly = true;
  notice.textContent = "";
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 20000);
  try {
    const response = await fetch(endpoint,{method:"POST",body:JSON.stringify(pending),headers:{"Content-Type":"text/plain;charset=UTF-8"},credentials:"omit",signal:abort.signal});
    const result = await response.json();
    if (!response.ok || !result.saved || result.id !== pending.id) throw new Error();
    document.querySelector("#sent-topic").textContent = pitch;
    compose.hidden = true;
    receipt.hidden = false;
    receipt.querySelector("h2").focus();
    form.reset();
    pending = null;
  } catch {
    notice.textContent = "We couldn’t confirm this was saved. Your text is still here. Please try again.";
  } finally {
    clearTimeout(timeout);
    topic.readOnly = notes.readOnly = false;
    send.disabled = false;
    send.textContent = "Send idea";
  }
});
document.querySelector("#again").addEventListener("click", () => {
  receipt.hidden = true;
  compose.hidden = false;
  topic.focus();
});
