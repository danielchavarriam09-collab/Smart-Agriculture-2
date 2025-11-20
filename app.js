import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.2/firebase-app.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/10.7.2/firebase-database.js";

// ------------------------
// CONFIGURACIÓN PERSONAL
// ------------------------
const firebaseConfig = {
  apiKey: "AIzaSyACb67SV2ZNWBMuhtkLbAhJSk1Kp1FSwGY",
  authDomain: "smart-irrigation-dashboa-618d2.firebaseapp.com",
  databaseURL: "https://smart-irrigation-dashboa-618d2-default-rtdb.firebaseio.com",
  projectId: "smart-irrigation-dashboa-618d2",
  storageBucket: "smart-irrigation-dashboa-618d2.firebasestorage.app",
  messagingSenderId: "1:848021091886:web:3469d7e24b1cc1af2751bf",
  appId: "xxxxxxx"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Rutas Firebase
const tempRef = ref(db, "sensores/temperatura");
const humRef = ref(db, "sensores/humedad");
const soilRef = ref(db, "sensores/soil");
const riegoRef = ref(db, "riego/estado");

// DOM
const tempEl = document.getElementById("temp");
const humEl = document.getElementById("hum");
const soilEl = document.getElementById("soil");
const riegoBtn = document.getElementById("riego-btn");

let riegoState = "2";

// --------- Barra humedad suelo ----------
function updateSoilBar(value) {
  const bar = document.getElementById("soil-bar");

  const percent = Math.min(100, Math.max(0, (value / 4095) * 100));
  bar.style.width = percent + "%";

  if (percent > 70) bar.style.background = "#2ecc71"; // húmedo
  else if (percent > 40) bar.style.background = "#f1c40f"; // medio
  else bar.style.background = "#e74c3c"; // seco
}

// --------- Botón riego ----------
onValue(riegoRef, (s) => {
  riegoState = s.val();
  
  if (riegoState === "1") {
    riegoBtn.textContent = "Desactivar Riego";
    riegoBtn.classList.add("active");
  } else {
    riegoBtn.textContent = "Activar Riego";
    riegoBtn.classList.remove("active");
  }
});

riegoBtn.addEventListener("click", () => {
  const newVal = riegoState === "1" ? "2" : "1";
  set(riegoRef, newVal);
});

// ----------- GRÁFICAS --------------
const labels = [];
const tempData = [];
const humData = [];
const soilData = [];

function createChart(ctx, label, color, dataArray) {
  return new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label,
        data: dataArray,
        borderColor: color,
        borderWidth: 2,
        tension: 0.3
      }]
    },
    options: {
      scales: { y: { beginAtZero: true } }
    }
  });
}

const tempChart = createChart(document.getElementById("tempChart"), "Temperatura", "#ff4d4d", tempData);
const humChart = createChart(document.getElementById("humChart"), "Humedad", "#4da6ff", humData);
const soilChart = createChart(document.getElementById("soilChart"), "Humedad del Suelo", "#2ecc71", soilData);

function updateChart(chart, val, arr) {
  if (labels.length > 20) {
    labels.shift();
    arr.shift();
  }
  labels.push(new Date().toLocaleTimeString().slice(0,5));
  arr.push(val);
  chart.update();
}

// ----------- ACTUALIZACIÓN REAL -----------
onValue(tempRef, s => {
  const v = s.val();
  tempEl.innerHTML = v;
  updateChart(tempChart, v, tempData);
});

onValue(humRef, s => {
  const v = s.val();
  humEl.innerHTML = v;
  updateChart(humChart, v, humData);
});

onValue(soilRef, s => {
  const v = s.val();
  soilEl.innerHTML = v;
  updateChart(soilChart, v, soilData);
  updateSoilBar(v);
});