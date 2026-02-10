const btn = document.getElementById("btn");
const out = document.getElementById("out");
const usersDiv = document.getElementById("users");
const statusPill = document.getElementById("status");

function setStatus(text) {
  statusPill.textContent = text;
}

function userCard(u) {
  return `
    <div class="card">
      <strong>${u.name}</strong><br/>
      <span class="muted">${u.email}</span><br/>
      <span class="muted">${u.address.city}</span>
    </div>
  `;
}

function formatCoords(lat, lon, acc) {
  const precisionMessage = acc <= 50 ? "✅ Ubicación precisa" : "⚠️ Ubicación aproximada";
  return (
    `📍 Ubicación obtenida\n\n` +
    `Latitud: ${lat}\n` +
    `Longitud: ${lon}\n` +
    `Precisión: ±${acc} metros\n` +
    `${precisionMessage}\n\n`
  );
}

btn.addEventListener("click", () => {
  out.textContent = "Obteniendo ubicación...";

  if (!("geolocation" in navigator)) {
    out.textContent = "El navegador no soporta geolocalización.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude, accuracy } = pos.coords;

      out.textContent = formatCoords(latitude, longitude, accuracy) + "Buscando dirección...";

      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;

      try {
        const response = await fetch(url, { headers: { Accept: "application/json" } });
        const data = await response.json();

        const road = data.address?.road || 'Desconocida';
        const city = data.address?.city || data.address?.town || 'Desconocida';
        const country = data.address?.country || 'Desconocido';

        out.textContent =
          formatCoords(latitude, longitude, accuracy) +
          `Dirección aproximada:\n` +
          `Calle: ${road}\n` +
          `Ciudad: ${city}\n` +
          `País: ${country}`;
      } catch (err) {
        out.textContent = formatCoords(latitude, longitude, accuracy) +
          "No se pudo obtener la dirección (API externa).";
      }

      setStatus("Cargando usuarios...");
      out.textContent += "\nCargando usuarios (API de datos)...\n";

      try {
        const r2 = await fetch("https://jsonplaceholder.typicode.com/users");
        const users = await r2.json();

        const filtrados = users.filter(user => user.name.length < 15).slice(0, 10);
        usersDiv.innerHTML = filtrados.map(userCard).join("");

        out.textContent += "Listo. Mostrando usuarios disponibles en tu zona (simulado).\n";
        setStatus("Listo");
      } catch (e) {
        out.textContent += "Error al cargar usuarios.\n";
        setStatus("Error");
      }
    },
    (err) => {
      out.textContent =
        `Error al obtener la ubicación\n` +
        `Código: ${err.code}\n` +
        `Mensaje: ${err.message}`;
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});