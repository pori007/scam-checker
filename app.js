const inputText = document.getElementById("inputText");
const analyzeBtn = document.getElementById("analyzeBtn");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");
const emptyState = document.getElementById("emptyState");
const resultArea = document.getElementById("resultArea");
const scoreValue = document.getElementById("scoreValue");
const scoreCircle = document.getElementById("scoreCircle");
const riskLabel = document.getElementById("riskLabel");
const riskSummary = document.getElementById("riskSummary");
const reasonList = document.getElementById("reasonList");
const adviceList = document.getElementById("adviceList");
const networkStatus = document.getElementById("networkStatus");

const rules = [
  {
    name: "緊急性を煽る表現",
    score: 18,
    patterns: ["至急", "緊急", "本日中", "今すぐ", "直ちに", "すぐに", "利用停止", "凍結"]
  },
  {
    name: "金銭要求・送金誘導",
    score: 24,
    patterns: ["振り込", "送金", "入金", "電子マネー", "ギフトカード", "Appleギフトカード", "コンビニで購入"]
  },
  {
    name: "認証情報の入力要求",
    score: 22,
    patterns: ["パスワード", "暗証番号", "認証コード", "本人確認", "ログイン", "アカウント確認"]
  },
  {
    name: "URL誘導",
    score: 16,
    patterns: ["http://", "https://", "bit.ly", "tinyurl", "こちらをクリック", "下記URL"]
  },
  {
    name: "公的機関・大手企業のなりすまし可能性",
    score: 14,
    patterns: ["警察", "税務署", "国税", "銀行", "クレジットカード", "楽天", "Amazon", "郵便局", "電力会社"]
  },
  {
    name: "不安を強く煽る文言",
    score: 12,
    patterns: ["法的措置", "差し押さえ", "未納", "異常検知", "不正アクセス", "強制"]
  }
];

function analyzeText(text) {
  const normalized = text.trim();

  if (!normalized) {
    return {
      score: 0,
      reasons: ["入力が空です。"],
      label: "未判定",
      summary: "文章を入力してください。",
      advice: ["SMSやメール本文を貼り付けて判定してください。"]
    };
  }

  let totalScore = 0;
  const reasons = [];

  for (const rule of rules) {
    const matched = rule.patterns.filter((pattern) => normalized.includes(pattern));
    if (matched.length > 0) {
      totalScore += rule.score;
      reasons.push(`${rule.name}（検出語: ${matched.join("、")}）`);
    }
  }

  if (normalized.length < 15) {
    totalScore += 5;
    reasons.push("文面が短すぎるため、文脈判断が難しいです。");
  }

  const hasManyExclamations = (normalized.match(/[!！]/g) || []).length >= 2;
  if (hasManyExclamations) {
    totalScore += 6;
    reasons.push("強い煽り表現の可能性があります。");
  }

  totalScore = Math.min(totalScore, 100);

  let label = "低リスク";
  let summary = "現時点では詐欺要素は強くありません。";
  let advice = [
    "送信元の公式窓口を別経路で確認する。",
    "文中のURLをそのまま開かない。",
    "少しでも不安なら家族や同僚に見せる。"
  ];

  if (totalScore >= 70) {
    label = "高リスク";
    summary = "詐欺の典型パターンにかなり近いです。即対応せず、まず確認してください。";
    advice = [
      "URLは開かず、公式アプリや公式サイトを自分で検索して確認する。",
      "ID・パスワード・認証コードを入力しない。",
      "金銭要求がある場合は支払わない。",
      "必要なら警察相談窓口や企業公式サポートに連絡する。"
    ];
  } else if (totalScore >= 40) {
    label = "中リスク";
    summary = "怪しい要素があります。慎重に真偽確認した方が安全です。";
    advice = [
      "差出人情報をうのみにしない。",
      "リンク先URLのドメインを確認する。",
      "本物かどうかを公式連絡先から確認する。"
    ];
  }

  if (reasons.length === 0) {
    reasons.push("明確な危険ワードは多く検出されませんでした。内容全体で判断してください。");
  }

  return { score: totalScore, reasons, label, summary, advice };
}

function renderResult(result) {
  emptyState.classList.add("hidden");
  resultArea.classList.remove("hidden");

  scoreValue.textContent = result.score;
  riskLabel.textContent = result.label;
  riskSummary.textContent = result.summary;

  if (result.score >= 70) {
    scoreCircle.style.borderColor = "#ef4444";
  } else if (result.score >= 40) {
    scoreCircle.style.borderColor = "#f59e0b";
  } else {
    scoreCircle.style.borderColor = "#22c55e";
  }

  reasonList.innerHTML = "";
  adviceList.innerHTML = "";

  result.reasons.forEach((reason) => {
    const li = document.createElement("li");
    li.textContent = reason;
    reasonList.appendChild(li);
  });

  result.advice.forEach((advice) => {
    const li = document.createElement("li");
    li.textContent = advice;
    adviceList.appendChild(li);
  });
}

analyzeBtn.addEventListener("click", () => {
  const result = analyzeText(inputText.value);
  renderResult(result);

  localStorage.setItem("scamCheckerLastInput", inputText.value);
  localStorage.setItem("scamCheckerLastResult", JSON.stringify(result));
});

sampleBtn.addEventListener("click", () => {
  inputText.value =
    "【重要】お客様のアカウントに異常なログインが確認されました。本日中に本人確認を完了しない場合、利用停止となります。下記URLからログインし、認証コードを入力してください。https://example-login-check.com";
});

clearBtn.addEventListener("click", () => {
  inputText.value = "";
  emptyState.classList.remove("hidden");
  resultArea.classList.add("hidden");
  localStorage.removeItem("scamCheckerLastInput");
  localStorage.removeItem("scamCheckerLastResult");
});

function updateNetworkStatus() {
  networkStatus.textContent = navigator.onLine ? "オンライン" : "オフライン";
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
updateNetworkStatus();

window.addEventListener("load", () => {
  const savedInput = localStorage.getItem("scamCheckerLastInput");
  const savedResult = localStorage.getItem("scamCheckerLastResult");

  if (savedInput) {
    inputText.value = savedInput;
  }

  if (savedResult) {
    try {
      renderResult(JSON.parse(savedResult));
    } catch (error) {
      console.error("保存結果の読み込みに失敗しました", error);
    }
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Service Worker登録失敗:", error);
    });
  });
}