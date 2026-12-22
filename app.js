// ==================== CONSTANTS & HELPERS ====================
const STORAGE_KEYS = {
  suppliers: "armazem_suppliers_v1",
  orders: "armazem_orders_v1",
  deliveries: "armazem_deliveries_v1",
  theme: "armazem_theme_v1"
};

const DAY_NAMES = {
  1: "2ª Feira",
  2: "3ª Feira",
  3: "4ª Feira",
  4: "5ª Feira",
  5: "6ª Feira",
  6: "Sábado",
  0: "Domingo"
};

const DAY_SHORT = {
  1: "2ª",
  2: "3ª",
  3: "4ª",
  4: "5ª",
  5: "6ª",
  6: "Sáb",
  0: "Dom"
};

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function fromISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(date, days) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return d;
}

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function getWeekOfMonth(date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstWeekday = firstDay.getDay() === 0 ? 7 : firstDay.getDay();
  return Math.ceil((date.getDate() + firstWeekday - 1) / 7);
}

function formatShortDate(date) {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}`;
}

function formatFullDate(date) {
  return `${DAY_NAMES[date.getDay()]}, ${formatShortDate(date)}/${date.getFullYear()}`;
}

function getDeliveryOffset(orderDay, deliveryDay) {
  let diff = (deliveryDay - orderDay + 7) % 7;
  if (diff === 0) diff = 7;
  return diff;
}

function getCurrentTimeHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function minutesBetween(hhmmA, hhmmB) {
  const [h1, m1] = hhmmA.split(":").map(Number);
  const [h2, m2] = hhmmB.split(":").map(Number);
  return (h2 * 60 + m2) - (h1 * 60 + m1);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==================== APPLICATION STATE ====================
const state = {
  suppliers: [],
  orders: {},
  deliveries: {},
  currentView: "day",
  selectedDate: null, // Date object (Mon-Fri)
  monthCursor: null,  // Date object (1st of month)
  daySearch: "",
  dayCutoff: "all",
  dayStatus: "all",
  supplierSearch: "",
  supplierDayFilter: "all",
  activeNoteContext: null
};

function loadState() {
  try {
    const savedSup = localStorage.getItem(STORAGE_KEYS.suppliers);
    state.suppliers = savedSup ? JSON.parse(savedSup) : structuredClone(INITIAL_SUPPLIERS);

    const savedOrders = localStorage.getItem(STORAGE_KEYS.orders);
    state.orders = savedOrders ? JSON.parse(savedOrders) : {};

    const savedDeliv = localStorage.getItem(STORAGE_KEYS.deliveries);
    state.deliveries = savedDeliv ? JSON.parse(savedDeliv) : {};
  } catch (e) {
    console.error("Erro ao carregar dados:", e);
    state.suppliers = structuredClone(INITIAL_SUPPLIERS);
  }

  const today = new Date();
  // Se for fim de semana, aponta para a próxima 2ª feira ou 6ª feira
  const dow = today.getDay();
  if (dow === 0) {
    state.selectedDate = addDays(today, 1);
  } else if (dow === 6) {
    state.selectedDate = addDays(today, 2);
  } else {
    state.selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }
  state.monthCursor = new Date(today.getFullYear(), today.getMonth(), 1);
}

const isOnlineHost = window.location.protocol.startsWith("http");
let lastCloudUpdatedAt = null;

function setSyncBadge(mode, text) {
  const badge = document.getElementById("syncBadge");
  if (!badge) return;
  badge.className = `sync-badge ${mode}`;
  badge.textContent = text;
}

async function syncFromCloud() {
  if (!isOnlineHost) return;
  try {
    const res = await fetch("/api/sync", { cache: "no-store" });
    if (!res.ok) throw new Error("Sync unavailable");
    const data = await res.json();
    if (data.updatedAt && data.updatedAt !== lastCloudUpdatedAt) {
      lastCloudUpdatedAt = data.updatedAt;
      if (Array.isArray(data.suppliers) && data.suppliers.length > 0) {
        state.suppliers = data.suppliers;
        localStorage.setItem(STORAGE_KEYS.suppliers, JSON.stringify(state.suppliers));
      }
      if (data.orders) {
        state.orders = { ...state.orders, ...data.orders };
        localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
      }
      if (data.deliveries) {
        state.deliveries = { ...state.deliveries, ...data.deliveries };
        localStorage.setItem(STORAGE_KEYS.deliveries, JSON.stringify(state.deliveries));
      }
      renderAll();
    }
    setSyncBadge("synced", "☁️ Sincronizado");
  } catch {
    setSyncBadge("", "💾 Local");
  }
}

async function pushToCloud(payload) {
  if (!isOnlineHost) return;
  setSyncBadge("syncing", "🔄 A guardar...");
  try {
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Sync failed");
    const data = await res.json();
    lastCloudUpdatedAt = data.updatedAt;
    setSyncBadge("synced", "☁️ Sincronizado");
  } catch {
    setSyncBadge("", "💾 Local (offline)");
  }
}

function saveSuppliers() {
  localStorage.setItem(STORAGE_KEYS.suppliers, JSON.stringify(state.suppliers));
  document.getElementById("supplierCountBadge").textContent = state.suppliers.length;
  pushToCloud({ suppliers: state.suppliers });
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
  pushToCloud({ orders: state.orders });
}

function saveDeliveries() {
  localStorage.setItem(STORAGE_KEYS.deliveries, JSON.stringify(state.deliveries));
  pushToCloud({ deliveries: state.deliveries });
}

// ==================== DOMAIN QUERIES ====================
function getOrdersForDate(date) {
  const dow = date.getDay(); // 1..5
  if (dow === 0 || dow === 6) return [];
  const iso = toISODate(date);
  const items = [];

  for (const sup of state.suppliers) {
    const matchingRules = (sup.rules || []).filter(r => r.orderDay === dow);
    for (const rule of matchingRules) {
      const offset = getDeliveryOffset(rule.orderDay, rule.deliveryDay);
      const arrivalDate = addDays(date, offset);
      const key = `${iso}__${sup.id}`;
      const record = state.orders[key] || { done: false, timestamp: null, note: "" };

      items.push({
        supplier: sup,
        rule,
        orderDate: date,
        orderISO: iso,
        arrivalDate,
        arrivalISO: toISODate(arrivalDate),
        offsetDays: offset,
        key,
        record
      });
    }
  }

  // Ordenar por hora limite e depois por nome
  items.sort((a, b) => {
    const c = (a.supplier.cutoff || "23:59").localeCompare(b.supplier.cutoff || "23:59");
    if (c !== 0) return c;
    return a.supplier.name.localeCompare(b.supplier.name, "pt");
  });

  return items;
}

function getDeliveriesForDate(date) {
  const dow = date.getDay(); // 1..5
  if (dow === 0 || dow === 6) return [];
  const iso = toISODate(date);
  const items = [];

  for (const sup of state.suppliers) {
    const matchingRules = (sup.rules || []).filter(r => r.deliveryDay === dow);
    for (const rule of matchingRules) {
      const offset = getDeliveryOffset(rule.orderDay, rule.deliveryDay);
      const originDate = addDays(date, -offset);
      const originISO = toISODate(originDate);
      const orderKey = `${originISO}__${sup.id}`;
      const orderRecord = state.orders[orderKey] || { done: false, timestamp: null, note: "" };

      const delivKey = `${iso}__${sup.id}__${originISO}`;
      const delivRecord = state.deliveries[delivKey] || { received: false, timestamp: null };

      items.push({
        supplier: sup,
        rule,
        deliveryDate: date,
        deliveryISO: iso,
        originDate,
        originISO,
        orderRecord,
        delivKey,
        delivRecord
      });
    }
  }

  items.sort((a, b) => {
    // Mostrar primeiro os que tiveram pedido marcado como feito
    if (a.orderRecord.done !== b.orderRecord.done) {
      return a.orderRecord.done ? -1 : 1;
    }
    return a.supplier.name.localeCompare(b.supplier.name, "pt");
  });

  return items;
}

// ==================== CLOCK & PERIOD HEADER ====================
function updateClock() {
  const now = new Date();
  const text = `Hoje: ${DAY_NAMES[now.getDay()]}, ${formatShortDate(now)}/${now.getFullYear()} • ${getCurrentTimeHHMM()}`;
  document.getElementById("liveClockSub").textContent = text;
}

function updatePeriodHeader() {
  const titleEl = document.getElementById("periodTitle");
  const rangeEl = document.getElementById("periodRange");

  if (state.currentView === "month") {
    const m = state.monthCursor.getMonth();
    const y = state.monthCursor.getFullYear();
    titleEl.textContent = `${MONTH_NAMES[m]} ${y}`;
    rangeEl.textContent = "Calendário Mensal por Semanas";
  } else if (state.currentView === "suppliers") {
    titleEl.textContent = "Base de Fornecedores";
    rangeEl.textContent = `${state.suppliers.length} fornecedores registados`;
  } else {
    const monday = getMondayOfWeek(state.selectedDate);
    const friday = addDays(monday, 4);
    const wom = getWeekOfMonth(monday);
    const monthName = MONTH_NAMES[monday.getMonth()];
    titleEl.textContent = `Semana ${wom} de ${monthName} ${monday.getFullYear()}`;
    rangeEl.textContent = `${formatShortDate(monday)} – ${formatShortDate(friday)}`;
  }
}

// ==================== RENDER: DAY VIEW ====================
function renderDayView() {
  const monday = getMondayOfWeek(state.selectedDate);
  const todayISO = toISODate(new Date());
  const selectedISO = toISODate(state.selectedDate);

  // 1. Weekday Strip
  const strip = document.getElementById("weekdayStrip");
  strip.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const d = addDays(monday, i);
    const iso = toISODate(d);
    const orders = getOrdersForDate(d);
    const doneCount = orders.filter(o => o.record.done).length;
    const delivs = getDeliveriesForDate(d);

    const btn = document.createElement("button");
    btn.className = `weekday-pill ${iso === selectedISO ? "active" : ""} ${iso === todayISO ? "is-today" : ""}`;
    btn.innerHTML = `
      <div class="wp-day">${DAY_NAMES[d.getDay()]}</div>
      <div class="wp-date">${formatShortDate(d)}</div>
      <div class="wp-stats">
        <span class="wp-stat-order">🛒 ${doneCount}/${orders.length}</span>
        <span class="wp-stat-deliv">🚚 ${delivs.length}</span>
      </div>
    `;
    btn.addEventListener("click", () => {
      state.selectedDate = d;
      renderAll();
    });
    strip.appendChild(btn);
  }

  // 2. KPIs
  const allOrders = getOrdersForDate(state.selectedDate);
  const allDeliveries = getDeliveriesForDate(state.selectedDate);
  const doneOrders = allOrders.filter(o => o.record.done).length;
  const pendingOrders = allOrders.length - doneOrders;
  const receivedDeliveries = allDeliveries.filter(d => d.delivRecord.received).length;
  const confirmedIncoming = allDeliveries.filter(d => d.orderRecord.done).length;

  document.getElementById("dayKpis").innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Data Selecionada</div>
      <div class="kpi-value" style="font-size:1.15rem">${DAY_NAMES[state.selectedDate.getDay()]}</div>
      <div class="kpi-sub">${formatShortDate(state.selectedDate)}/${state.selectedDate.getFullYear()} • Semana ${getWeekOfMonth(state.selectedDate)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Pedidos a Fazer</div>
      <div class="kpi-value" style="color:var(--primary)">${doneOrders} <span style="font-size:0.95rem;color:var(--text-muted);font-weight:600">/ ${allOrders.length} feitos</span></div>
      <div class="kpi-sub">${pendingOrders === 0 ? "Tudo enviado!" : `${pendingOrders} pendente(s)`}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Entregas Previstas</div>
      <div class="kpi-value" style="color:var(--teal)">${receivedDeliveries} <span style="font-size:0.95rem;color:var(--text-muted);font-weight:600">/ ${allDeliveries.length} recebidas</span></div>
      <div class="kpi-sub">${confirmedIncoming} com pedido registado</div>
    </div>
  `;

  // 3. Filter Orders
  const search = state.daySearch.trim().toLowerCase();
  const filteredOrders = allOrders.filter(item => {
    if (search && !item.supplier.name.toLowerCase().includes(search)) return false;
    if (state.dayCutoff !== "all" && item.supplier.cutoff !== state.dayCutoff) return false;
    if (state.dayStatus === "pending" && item.record.done) return false;
    if (state.dayStatus === "done" && !item.record.done) return false;
    return true;
  });

  document.getElementById("ordersColCounter").textContent = `${doneOrders}/${allOrders.length}`;

  const ordersList = document.getElementById("ordersList");
  if (filteredOrders.length === 0) {
    ordersList.innerHTML = `<div class="empty-state">Sem pedidos para mostrar com os filtros atuais.</div>`;
  } else {
    ordersList.innerHTML = "";
    const isToday = selectedISO === todayISO;
    const nowHHMM = getCurrentTimeHHMM();

    // Group by cutoff time
    let currentCutoff = null;
    for (const item of filteredOrders) {
      if (item.supplier.cutoff !== currentCutoff) {
        currentCutoff = item.supplier.cutoff;
        const minsLeft = isToday ? minutesBetween(nowHHMM, currentCutoff) : 999;
        const groupLabel = document.createElement("div");
        groupLabel.className = `cutoff-group-label ${isToday && minsLeft < 0 ? "urgent" : ""}`;
        let urgencyText = "";
        if (isToday) {
          if (minsLeft < 0) urgencyText = "⚠️ Hora limite ultrapassada";
          else if (minsLeft <= 60) urgencyText = `⏳ Faltam ${minsLeft} min`;
        }
        groupLabel.innerHTML = `<span>⏰ Enviar até às ${currentCutoff}</span><span>${urgencyText}</span>`;
        ordersList.appendChild(groupLabel);
      }

      const minsLeft = isToday ? minutesBetween(nowHHMM, item.supplier.cutoff) : 999;
      const isOverdue = isToday && !item.record.done && minsLeft < 0;
      const isSoon = isToday && !item.record.done && minsLeft >= 0 && minsLeft <= 60;

      const card = document.createElement("div");
      card.className = `op-card ${item.record.done ? "is-done" : ""} ${isOverdue ? "is-overdue" : isSoon ? "is-soon" : ""}`;

      const arrivalText = `Chega ${DAY_NAMES[item.arrivalDate.getDay()]} (${formatShortDate(item.arrivalDate)})`;
      const timeBadgeClass = isOverdue ? "overdue" : isSoon ? "soon" : "";

      card.innerHTML = `
        <div class="op-card-main">
          <div class="op-title">${escapeHtml(item.supplier.name)}</div>
          <div class="op-meta">
            <span class="pill pill-time ${timeBadgeClass}">⏰ Até ${item.supplier.cutoff}</span>
            <span class="pill pill-arrival">🚚 ${arrivalText}</span>
            ${item.rule.note === "SOS" ? `<span class="pill pill-sos">🚨 SOS</span>` : ""}
            ${item.supplier.specialNote ? `<span class="pill pill-warn">ℹ️ ${escapeHtml(item.supplier.specialNote)}</span>` : ""}
            ${item.record.done && item.record.timestamp ? `<span class="pill pill-done-info">✓ Feito às ${item.record.timestamp}</span>` : ""}
          </div>
          ${item.record.note ? `<div class="op-note-preview">📝 ${escapeHtml(item.record.note)}</div>` : ""}
        </div>
        <div class="op-card-actions">
          <button class="btn-check ${item.record.done ? "checked" : ""}">
            ${item.record.done ? "✓ Pedido Feito" : "Marcar Feito"}
          </button>
          <button class="btn-note">${item.record.note ? "Editar nota" : "+ Nota / Nº Enc."}</button>
        </div>
      `;

      card.querySelector(".btn-check").addEventListener("click", () => {
        toggleOrderDone(item.key);
      });
      card.querySelector(".btn-note").addEventListener("click", () => {
        openNoteModal(item);
      });

      ordersList.appendChild(card);
    }
  }

  // 4. Filter & Render Deliveries
  const filteredDeliveries = allDeliveries.filter(item => {
    if (search && !item.supplier.name.toLowerCase().includes(search)) return false;
    return true;
  });

  document.getElementById("deliveriesColCounter").textContent = `${receivedDeliveries}/${allDeliveries.length}`;
  const deliveriesList = document.getElementById("deliveriesList");

  if (filteredDeliveries.length === 0) {
    deliveriesList.innerHTML = `<div class="empty-state">Sem entregas previstas para este dia.</div>`;
  } else {
    deliveriesList.innerHTML = "";
    for (const item of filteredDeliveries) {
      const card = document.createElement("div");
      card.className = `op-card ${item.delivRecord.received ? "is-done" : ""}`;

      const originLabel = `Pedido de ${DAY_SHORT[item.originDate.getDay()]} (${formatShortDate(item.originDate)})`;
      const orderStatusBadge = item.orderRecord.done
        ? `<span class="pill pill-done-info">✓ Pedido feito${item.orderRecord.timestamp ? ` (${item.orderRecord.timestamp})` : ""}</span>`
        : `<span class="pill pill-warn">⏳ Pedido não marcado</span>`;

      card.innerHTML = `
        <div class="op-card-main">
          <div class="op-title">${escapeHtml(item.supplier.name)}</div>
          <div class="op-meta">
            <span class="pill pill-origin">📋 ${originLabel}</span>
            ${orderStatusBadge}
            ${item.rule.note === "SOS" ? `<span class="pill pill-sos">🚨 SOS</span>` : ""}
            ${item.delivRecord.received && item.delivRecord.timestamp ? `<span class="pill pill-done-info">📦 Recebido às ${item.delivRecord.timestamp}</span>` : ""}
          </div>
          ${item.orderRecord.note ? `<div class="op-note-preview">📝 ${escapeHtml(item.orderRecord.note)}</div>` : ""}
        </div>
        <div class="op-card-actions">
          <button class="btn-check btn-check-deliv ${item.delivRecord.received ? "checked" : ""}">
            ${item.delivRecord.received ? "✓ Recebido" : "Confirmar Chegada"}
          </button>
        </div>
      `;

      card.querySelector(".btn-check-deliv").addEventListener("click", () => {
        toggleDeliveryReceived(item.delivKey);
      });

      deliveriesList.appendChild(card);
    }
  }
}

function toggleOrderDone(key) {
  const existing = state.orders[key] || { done: false, timestamp: null, note: "" };
  existing.done = !existing.done;
  existing.timestamp = existing.done ? getCurrentTimeHHMM() : null;
  state.orders[key] = existing;
  saveOrders();
  renderAll();
}

function toggleDeliveryReceived(key) {
  const existing = state.deliveries[key] || { received: false, timestamp: null };
  existing.received = !existing.received;
  existing.timestamp = existing.received ? getCurrentTimeHHMM() : null;
  state.deliveries[key] = existing;
  saveDeliveries();
  renderAll();
}

// ==================== RENDER: WEEK VIEW ====================
function renderWeekView() {
  const monday = getMondayOfWeek(state.selectedDate);
  const todayISO = toISODate(new Date());
  const grid = document.getElementById("weekGrid");
  grid.innerHTML = "";

  for (let i = 0; i < 5; i++) {
    const d = addDays(monday, i);
    const iso = toISODate(d);
    const orders = getOrdersForDate(d);
    const doneCount = orders.filter(o => o.record.done).length;
    const delivs = getDeliveriesForDate(d);
    const pct = orders.length ? Math.round((doneCount / orders.length) * 100) : 0;

    const col = document.createElement("div");
    col.className = `week-col ${iso === todayISO ? "is-today" : ""}`;
    col.innerHTML = `
      <div class="week-col-head">
        <div class="week-col-title">
          <span>${DAY_NAMES[d.getDay()]}</span>
          <span style="font-size:0.8rem;color:var(--primary)">${doneCount}/${orders.length}</span>
        </div>
        <div class="week-col-date">${formatShortDate(d)}/${d.getFullYear()}</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="week-col-body">
        <div class="week-section-label">🛒 Pedidos (${orders.length})</div>
        <div class="week-orders-slot"></div>
        <div class="week-section-label" style="margin-top:6px">🚚 Entregas (${delivs.length})</div>
        <div class="week-delivs-slot"></div>
      </div>
    `;

    const ordersSlot = col.querySelector(".week-orders-slot");
    const isTodayCol = iso === todayISO;
    const nowHHMM = getCurrentTimeHHMM();
    orders.forEach(item => {
      const minsLeft = isTodayCol ? minutesBetween(nowHHMM, item.supplier.cutoff) : 999;
      const isOverdue = isTodayCol && !item.record.done && minsLeft < 0;
      const isSoon = isTodayCol && !item.record.done && minsLeft >= 0 && minsLeft <= 60;
      const div = document.createElement("div");
      div.className = `week-mini-item ${item.record.done ? "done" : ""} ${isOverdue ? "is-overdue" : isSoon ? "is-soon" : ""}`;
      div.title = "Clique para marcar/desmarcar pedido feito";
      div.innerHTML = `
        <div class="week-mini-top">
          <span>${escapeHtml(item.supplier.name)}</span>
          <span>${item.record.done ? "✅" : "⬜"}</span>
        </div>
        <div class="week-mini-sub">
          <span>⏰ ${item.supplier.cutoff}</span>
          <span>🚚 ${DAY_SHORT[item.arrivalDate.getDay()]} ${formatShortDate(item.arrivalDate)}</span>
        </div>
      `;
      div.addEventListener("click", () => toggleOrderDone(item.key));
      ordersSlot.appendChild(div);
    });

    const delivsSlot = col.querySelector(".week-delivs-slot");
    delivs.forEach(item => {
      const div = document.createElement("div");
      div.className = `week-mini-item ${item.delivRecord.received ? "done" : ""}`;
      div.title = "Clique para confirmar chegada";
      div.innerHTML = `
        <div class="week-mini-top">
          <span>${escapeHtml(item.supplier.name)}</span>
          <span>${item.delivRecord.received ? "📦" : "🕒"}</span>
        </div>
        <div class="week-mini-sub">
          <span>Ped: ${DAY_SHORT[item.originDate.getDay()]} ${formatShortDate(item.originDate)}</span>
          <span>${item.orderRecord.done ? "Pedido OK" : "S/ registo"}</span>
        </div>
      `;
      div.addEventListener("click", () => toggleDeliveryReceived(item.delivKey));
      delivsSlot.appendChild(div);
    });

    grid.appendChild(col);
  }
}

// ==================== RENDER: MONTH VIEW ====================
function renderMonthView() {
  const cal = document.getElementById("monthCalendar");
  const year = state.monthCursor.getFullYear();
  const month = state.monthCursor.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startMonday = getMondayOfWeek(firstOfMonth);
  const todayISO = toISODate(new Date());

  let html = `
    <div class="month-weekdays">
      <div>Semana</div>
      <div>2ª Feira</div>
      <div>3ª Feira</div>
      <div>4ª Feira</div>
      <div>5ª Feira</div>
      <div>6ª Feira</div>
      <div>Sábado</div>
      <div>Domingo</div>
    </div>
  `;

  cal.innerHTML = html;

  let cursor = new Date(startMonday);
  for (let w = 0; w < 6; w++) {
    // Parar se já passámos do mês atual
    if (w > 0 && cursor.getMonth() !== month && cursor > firstOfMonth) break;

    const row = document.createElement("div");
    row.className = "month-week-row";

    const weekLabel = document.createElement("div");
    weekLabel.className = "month-week-label";
    weekLabel.innerHTML = `<span>Sem. ${w + 1}</span><span style="font-weight:500;font-size:0.7rem">${formatShortDate(cursor)}</span>`;
    const weekStartCopy = new Date(cursor);
    weekLabel.addEventListener("click", () => {
      state.selectedDate = weekStartCopy;
      switchView("week");
    });
    row.appendChild(weekLabel);

    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(cursor);
      const iso = toISODate(cellDate);
      const isOther = cellDate.getMonth() !== month;
      const isToday = iso === todayISO;

      const cell = document.createElement("div");
      cell.className = `month-cell ${isOther ? "other-month" : ""} ${isToday ? "is-today" : ""}`;

      const orders = getOrdersForDate(cellDate);
      const doneCount = orders.filter(o => o.record.done).length;
      const delivs = getDeliveriesForDate(cellDate);

      let badgesHtml = "";
      if (orders.length > 0) {
        const allDone = doneCount === orders.length;
        badgesHtml += `<span class="mc-badge mc-order ${allDone ? "all-done" : ""}">🛒 ${doneCount}/${orders.length}</span>`;
      }
      if (delivs.length > 0) {
        badgesHtml += `<span class="mc-badge mc-deliv">🚚 ${delivs.length} entregas</span>`;
      }

      cell.innerHTML = `
        <div class="mc-num">
          <span>${cellDate.getDate()}</span>
          ${isToday ? `<span style="font-size:0.65rem;color:var(--primary)">HOJE</span>` : ""}
        </div>
        ${badgesHtml}
      `;

      cell.addEventListener("click", () => {
        if (cellDate.getDay() === 0 || cellDate.getDay() === 6) {
          state.selectedDate = getMondayOfWeek(cellDate);
        } else {
          state.selectedDate = cellDate;
        }
        switchView("day");
      });

      row.appendChild(cell);
      cursor = addDays(cursor, 1);
    }

    cal.appendChild(row);
  }
}

// ==================== RENDER: SUPPLIERS VIEW ====================
function renderSuppliersView() {
  const tbody = document.getElementById("suppliersTableBody");
  const search = state.supplierSearch.trim().toLowerCase();
  const dayFilter = state.supplierDayFilter;

  const filtered = state.suppliers.filter(sup => {
    if (search) {
      const hay = `${sup.name} ${sup.obs} ${sup.specialNote || ""}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (dayFilter !== "all") {
      const targetDay = Number(dayFilter);
      if (!(sup.rules || []).some(r => r.orderDay === targetDay)) return false;
    }
    return true;
  });

  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">Nenhum fornecedor encontrado.</td></tr>`;
    return;
  }

  for (const sup of filtered) {
    const tr = document.createElement("tr");
    const rulesHtml = (sup.rules || [])
      .map(r => `<span class="rule-badge">${DAY_SHORT[r.orderDay]} → ${DAY_SHORT[r.deliveryDay]}${r.note ? ` (${r.note})` : ""}</span>`)
      .join("");

    tr.innerHTML = `
      <td><strong>${escapeHtml(sup.name)}</strong></td>
      <td><span class="pill pill-time">⏰ ${escapeHtml(sup.cutoff)}</span></td>
      <td><div class="rule-badges">${rulesHtml}</div></td>
      <td>
        ${sup.specialNote ? `<span class="pill pill-warn">${escapeHtml(sup.specialNote)}</span> ` : ""}
        <span style="color:var(--text-muted);font-size:0.8rem">${escapeHtml(sup.obs)}</span>
      </td>
      <td class="no-print">
        <button class="btn btn-soft btn-sm btn-edit-sup">Editar</button>
        <button class="btn btn-danger-outline btn-sm btn-del-sup">Apagar</button>
      </td>
    `;

    tr.querySelector(".btn-edit-sup").addEventListener("click", () => openSupplierModal(sup));
    tr.querySelector(".btn-del-sup").addEventListener("click", () => {
      if (confirm(`Remover fornecedor "${sup.name}"?`)) {
        state.suppliers = state.suppliers.filter(s => s.id !== sup.id);
        saveSuppliers();
        renderAll();
      }
    });

    tbody.appendChild(tr);
  }
}

// ==================== MODALS ====================
function openModal(id) {
  document.getElementById(id).classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function openNoteModal(item) {
  state.activeNoteContext = item;
  document.getElementById("noteModalTitle").textContent = item.supplier.name;
  document.getElementById("noteModalSubtitle").textContent =
    `Pedido de ${DAY_NAMES[item.orderDate.getDay()]} (${formatShortDate(item.orderDate)}) → Chega ${DAY_NAMES[item.arrivalDate.getDay()]} (${formatShortDate(item.arrivalDate)})`;
  document.getElementById("orderNoteInput").value = item.record.note || "";
  openModal("noteModal");
}

function addRuleRow(orderDay = 1, deliveryDay = 3, note = "") {
  const container = document.getElementById("rulesContainer");
  const row = document.createElement("div");
  row.className = "rule-row";
  row.innerHTML = `
    <span style="font-size:0.8rem;font-weight:600">Pedir:</span>
    <select class="rule-order">
      ${[1, 2, 3, 4, 5].map(d => `<option value="${d}" ${d === orderDay ? "selected" : ""}>${DAY_NAMES[d]}</option>`).join("")}
    </select>
    <span style="font-size:0.8rem;font-weight:600">→ Entrega:</span>
    <select class="rule-deliv">
      ${[1, 2, 3, 4, 5].map(d => `<option value="${d}" ${d === deliveryDay ? "selected" : ""}>${DAY_NAMES[d]}</option>`).join("")}
    </select>
    <input type="text" class="rule-note" placeholder="Nota (ex: SOS)" value="${escapeHtml(note)}" style="max-width:110px" />
    <button type="button" class="btn btn-danger-outline btn-sm btn-remove-rule">✕</button>
  `;
  row.querySelector(".btn-remove-rule").addEventListener("click", () => row.remove());
  container.appendChild(row);
}

function openSupplierModal(sup = null) {
  document.getElementById("supplierModalTitle").textContent = sup ? "Editar Fornecedor" : "Novo Fornecedor";
  document.getElementById("supId").value = sup ? sup.id : "";
  document.getElementById("supName").value = sup ? sup.name : "";
  document.getElementById("supCutoff").value = sup ? sup.cutoff : "15:30";
  document.getElementById("supSpecial").value = sup ? (sup.specialNote || "") : "";

  const container = document.getElementById("rulesContainer");
  container.innerHTML = "";
  if (sup && sup.rules && sup.rules.length) {
    sup.rules.forEach(r => addRuleRow(r.orderDay, r.deliveryDay, r.note || ""));
  } else {
    addRuleRow(1, 3, "");
  }
  openModal("supplierModal");
}

// ==================== NAVIGATION & EVENTS ====================
function switchView(viewName) {
  state.currentView = viewName;
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });
  document.querySelectorAll(".view-section").forEach(sec => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });
  renderAll();
}

function renderAll() {
  updatePeriodHeader();
  document.getElementById("supplierCountBadge").textContent = state.suppliers.length;

  if (state.currentView === "day") renderDayView();
  else if (state.currentView === "week") renderWeekView();
  else if (state.currentView === "month") renderMonthView();
  else if (state.currentView === "suppliers") renderSuppliersView();
}

function initEvents() {
  // Tabs
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // Period navigation
  document.getElementById("btnPrevPeriod").addEventListener("click", () => {
    if (state.currentView === "month") {
      state.monthCursor = new Date(state.monthCursor.getFullYear(), state.monthCursor.getMonth() - 1, 1);
    } else {
      state.selectedDate = addDays(state.selectedDate, -7);
    }
    renderAll();
  });

  document.getElementById("btnNextPeriod").addEventListener("click", () => {
    if (state.currentView === "month") {
      state.monthCursor = new Date(state.monthCursor.getFullYear(), state.monthCursor.getMonth() + 1, 1);
    } else {
      state.selectedDate = addDays(state.selectedDate, 7);
    }
    renderAll();
  });

  document.getElementById("btnToday").addEventListener("click", () => {
    const today = new Date();
    const dow = today.getDay();
    state.selectedDate = dow === 0 ? addDays(today, 1) : dow === 6 ? addDays(today, 2) : new Date(today.getFullYear(), today.getMonth(), today.getDate());
    state.monthCursor = new Date(today.getFullYear(), today.getMonth(), 1);
    renderAll();
  });

  // Day filters
  document.getElementById("daySearch").addEventListener("input", e => {
    state.daySearch = e.target.value;
    renderDayView();
  });

  document.querySelectorAll("#cutoffChips .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#cutoffChips .chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      state.dayCutoff = chip.dataset.cutoff;
      renderDayView();
    });
  });

  document.getElementById("dayStatusFilter").addEventListener("change", e => {
    state.dayStatus = e.target.value;
    renderDayView();
  });

  // Supplier filters
  document.getElementById("supplierSearch").addEventListener("input", e => {
    state.supplierSearch = e.target.value;
    renderSuppliersView();
  });

  document.querySelectorAll("#supplierDayFilter .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("#supplierDayFilter .chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      state.supplierDayFilter = chip.dataset.day;
      renderSuppliersView();
    });
  });

  // Modals close
  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });

  // Save Note
  document.getElementById("saveNoteBtn").addEventListener("click", () => {
    if (!state.activeNoteContext) return;
    const key = state.activeNoteContext.key;
    const existing = state.orders[key] || { done: false, timestamp: null, note: "" };
    existing.note = document.getElementById("orderNoteInput").value.trim();
    state.orders[key] = existing;
    saveOrders();
    closeModal("noteModal");
    renderAll();
  });

  // Add / Edit Supplier
  document.getElementById("btnAddSupplier").addEventListener("click", () => openSupplierModal(null));
  document.getElementById("btnAddRule").addEventListener("click", () => addRuleRow(1, 3, ""));

  document.getElementById("saveSupplierBtn").addEventListener("click", () => {
    const name = document.getElementById("supName").value.trim();
    const cutoff = document.getElementById("supCutoff").value || "15:30";
    const specialNote = document.getElementById("supSpecial").value.trim();
    if (!name) {
      alert("Indique o nome do fornecedor.");
      return;
    }

    const rules = [];
    document.querySelectorAll("#rulesContainer .rule-row").forEach(row => {
      const orderDay = Number(row.querySelector(".rule-order").value);
      const deliveryDay = Number(row.querySelector(".rule-deliv").value);
      const note = row.querySelector(".rule-note").value.trim();
      rules.push(note ? { orderDay, deliveryDay, note } : { orderDay, deliveryDay });
    });

    if (rules.length === 0) {
      alert("Adicione pelo menos uma regra de Pedido → Entrega.");
      return;
    }

    const existingId = document.getElementById("supId").value;
    const obs = `Enviar pedido até às ${cutoff.replace(":", ":")} horas`;

    if (existingId) {
      const idx = state.suppliers.findIndex(s => s.id === existingId);
      if (idx !== -1) {
        state.suppliers[idx] = {
          ...state.suppliers[idx],
          name,
          cutoff,
          obs,
          specialNote: specialNote || undefined,
          rules
        };
      }
    } else {
      const newId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);
      state.suppliers.push({
        id: newId,
        name,
        cutoff,
        obs,
        specialNote: specialNote || undefined,
        type: "fixed",
        rules
      });
    }

    state.suppliers.sort((a, b) => a.name.localeCompare(b.name, "pt"));
    saveSuppliers();
    closeModal("supplierModal");
    renderAll();
  });

  // Theme toggle
  document.getElementById("btnThemeToggle").addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // Print
  document.getElementById("btnPrint").addEventListener("click", () => window.print());

  // Backup modal
  document.getElementById("btnBackup").addEventListener("click", () => openModal("backupModal"));

  document.getElementById("btnExportJson").addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      suppliers: state.suppliers,
      orders: state.orders,
      deliveries: state.deliveries
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `armazem-backup-${toISODate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("importJsonInput").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target.result);
        if (Array.isArray(data.suppliers)) state.suppliers = data.suppliers;
        if (data.orders) state.orders = data.orders;
        if (data.deliveries) state.deliveries = data.deliveries;
        saveSuppliers();
        saveOrders();
        saveDeliveries();
        closeModal("backupModal");
        renderAll();
        alert("Backup importado com sucesso!");
      } catch {
        alert("Ficheiro de backup inválido.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("btnResetDefaults").addEventListener("click", () => {
    if (confirm("Repor os 56 fornecedores originais das folhas?")) {
      state.suppliers = structuredClone(INITIAL_SUPPLIERS);
      saveSuppliers();
      closeModal("backupModal");
      renderAll();
    }
  });
}

// ==================== THEME ====================
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  const btn = document.getElementById("btnThemeToggle");
  if (btn) {
    btn.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }
  localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  if (saved) {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }
}

// ==================== BOOTSTRAP ====================
initTheme();
loadState();
initEvents();
updateClock();
setInterval(updateClock, 30000);
renderAll();
if (isOnlineHost) {
  syncFromCloud();
  setInterval(syncFromCloud, 10000);
  window.addEventListener("focus", syncFromCloud);
}
