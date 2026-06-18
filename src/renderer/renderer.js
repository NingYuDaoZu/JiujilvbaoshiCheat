const NATURES = [
  "勤奋", "怕寂寞", "勇敢", "固执", "顽皮",
  "大胆", "坦率", "悠闲", "淘气", "乐天",
  "胆小", "急躁", "认真", "爽朗", "天真",
  "内敛", "慢吞吞", "冷静", "害羞", "马虎",
  "温和", "温顺", "自大", "慎重", "浮躁"
];

const select = document.getElementById("natureSelect");
const applyBtn = document.getElementById("applyBtn");
const readBtn = document.getElementById("readBtn");
const attachBtn = document.getElementById("attachBtn");
const statusEl = document.getElementById("status");
const currentNature = document.getElementById("currentNature");
const connDot = document.getElementById("connDot");
const connText = document.getElementById("connText");
const mainPanel = document.getElementById("mainPanel");

let connected = false;

NATURES.forEach(function(n, i) {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = i + " " + n;
  select.appendChild(opt);
});

function setStatus(text, isError) {
  statusEl.textContent = text;
  statusEl.className = "status " + (isError ? "status-error" : "status-ok");
}

function setConnected(ok) {
  connected = ok;
  connDot.className = "dot " + (ok ? "dot-green" : "dot-red");
  connText.textContent = ok ? "已连接" : "未连接";
  mainPanel.style.display = ok ? "block" : "none";
}

attachBtn.addEventListener("click", async function() {
  setStatus("正在连接...", false);
  attachBtn.disabled = true;
  try {
    const result = await window.cheatAPI.attach();
    if (result.success) {
      setConnected(true);
      setStatus("已连接到 PID: " + result.pid, false);
    } else {
      setStatus("连接失败: " + result.error, true);
    }
  } catch (e) {
    setStatus("连接失败: " + e.message, true);
  }
  attachBtn.disabled = false;
});

readBtn.addEventListener("click", async function() {
  if (!connected) { setStatus("请先连接模拟器", true); return; }
  setStatus("正在读取...", false);
  readBtn.disabled = true;
  try {
    const result = await window.cheatAPI.readNature();
    if (result.success) {
      const idx = result.natureIndex;
      const name = (idx >= 0 && idx < 25) ? NATURES[idx] : "未知";
      currentNature.textContent = idx + " " + name + " (原始值: " + result.natureValue + ")";
      setStatus("读取成功", false);
    } else {
      setStatus("读取失败: " + result.error, true);
    }
  } catch (e) {
    setStatus("读取失败: " + e.message, true);
  }
  readBtn.disabled = false;
});

applyBtn.addEventListener("click", async function() {
  if (!connected) { setStatus("请先连接模拟器", true); return; }
  const natureIdx = select.selectedIndex;
  const randomSeed = Math.floor(Math.random() * 32767) + 1;
  setStatus("正在写入...", false);
  applyBtn.disabled = true;
  try {
    const result = await window.cheatAPI.applyNature(natureIdx, randomSeed);
    if (result.success) {
      setStatus("已写入: " + NATURES[natureIdx] + " (值: " + result.writtenValue + ")", false);
      const readResult = await window.cheatAPI.readNature();
      if (readResult.success) {
        const idx = readResult.natureIndex;
        const name = (idx >= 0 && idx < 25) ? NATURES[idx] : "未知";
        currentNature.textContent = idx + " " + name + " (原始值: " + readResult.natureValue + ")";
      }
    } else {
      setStatus("写入失败: " + result.error, true);
    }
  } catch (e) {
    setStatus("写入失败: " + e.message, true);
  }
  applyBtn.disabled = false;
});