export {};

const SERVER_URL = "http://localhost:5050";

const $ = (id: string) => document.getElementById(id)!;
const statusSpan = $("status");
const btnConnect = $("connect") as HTMLButtonElement;
const btnCreate = $("create") as HTMLButtonElement;
const btnJoin = $("join") as HTMLButtonElement;
const roomIdInput = $("roomId") as HTMLInputElement;
const chatBox = $("chat");
const nickInput = $("nick") as HTMLInputElement;
const msgInput = $("msg") as HTMLInputElement;
const btnSend = $("send") as HTMLButtonElement;

let socket: any = null;

function logChat(line: string) {
  const div = document.createElement("div");
  div.textContent = `[${new Date().toLocaleTimeString()}] ${line}`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

btnConnect.onclick = () => {
  if (socket?.connected) { statusSpan.textContent = "Already connected"; return; }
  socket = window.io(SERVER_URL, { transports: ["websocket"] });

  socket.on("connect", () => { statusSpan.textContent = `Connected (${socket.id})`; });
  socket.on("disconnect", () => { statusSpan.textContent = "Disconnected"; });
  socket.on("debug:welcome", (m: any) => { logChat(`server: ${m.msg}`); });

  socket.on("chat:msg", (m: any) => { logChat(`${m.nick}: ${m.text}`); });
};

btnCreate.onclick = () => {
  socket?.emit("room:create", (res: any) => {
    if (res?.ok) {
      roomIdInput.value = res.roomId;
      statusSpan.textContent = `Room created: ${res.roomId} (Host:${res.isHost})`;
    }
  });
};

btnJoin.onclick = () => {
  const roomId = roomIdInput.value.trim();
  if (!roomId) return;
  socket?.emit("room:join", { roomId }, (res: any) => {
    statusSpan.textContent = res?.ok ? `Joined ${roomId} (Host:${res.isHost})` : "Join failed";
  });
};

btnSend.onclick = () => {
  const roomId = roomIdInput.value.trim();
  const nick = nickInput.value.trim() || "Guest";
  const text = msgInput.value.trim();
  if (!roomId || !text) return;
  socket?.emit("chat:msg", { roomId, nick, text });
  msgInput.value = "";
};

chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab?.id) return;
  chrome.tabs.sendMessage(tab.id, { type: 'video:cmd', cmd: 'play' });
});