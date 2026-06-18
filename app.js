const NATURES = [
  "勤奋", "怕寂寞", "勇敢", "固执", "顽皮",
  "大胆", "坦率", "悠闲", "淘气", "乐天",
  "胆小", "急躁", "认真", "爽朗", "天真",
  "内敛", "慢吞吞", "冷静", "害羞", "马虎",
  "温和", "温顺", "自大", "慎重", "浮躁"
];

const select = document.getElementById("natureSelect");
const applyBtn = document.getElementById("applyBtn");
const statusEl = document.getElementById("status");

NATURES.forEach(function(n, i) {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = i + " " + n;
  select.appendChild(opt);
});

applyBtn.addEventListener("click", function() {
  const idx = select.selectedIndex;
  statusEl.textContent = "已选择：" + idx + " " + NATURES[idx] + "（UI 原型，未真正写入）";
});