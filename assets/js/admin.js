// ==========================================================================
// PANEL DE ADMINISTRACIÓN FRONTEND (LOCALSTORAGE) - KUBO INMUEBLES
// ==========================================================================

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'kubo2026';

function initAdminPanel() {
  const openBtn = document.getElementById('openAdminBtn');
  const closeBtn = document.getElementById('closeAdminBtn');
  const adminModal = document.getElementById('adminModal');
  const loginForm = document.getElementById('adminLoginForm');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const resetBtn = document.getElementById('adminResetBtn');

  if (!openBtn || !adminModal) return;

  openBtn.addEventListener('click', () => {
    adminModal.classList.remove('hidden');
    adminModal.classList.add('flex');
    renderAdminView();
  });

  closeBtn.addEventListener('click', () => {
    adminModal.classList.add('hidden');
    adminModal.classList.remove('flex');
  });

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('adminUserInput').value.trim();
      const pass = document.getElementById('adminPassInput').value.trim();
      const errorMsg = document.getElementById('adminLoginError');

      if (user === ADMIN_USER && pass === ADMIN_PASS) {
        sessionStorage.setItem('kubo_admin_auth', 'true');
        errorMsg.classList.add('hidden');
        loginForm.reset();
        renderAdminView();
      } else {
        errorMsg.classList.remove('hidden');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem('kubo_admin_auth');
      renderAdminView();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY_KUBO);
      developments = JSON.parse(JSON.stringify(defaultDevelopments));
      applyAdminChangesToSite();
      renderAdminTable();
    });
  }
}

function renderAdminView() {
  const isLoggedIn = sessionStorage.getItem('kubo_admin_auth') === 'true';
  const loginBox = document.getElementById('adminLoginBox');
  const dashboardBox = document.getElementById('adminDashboardBox');

  if (isLoggedIn) {
    loginBox.classList.add('hidden');
    dashboardBox.classList.remove('hidden');
    renderAdminTable();
  } else {
    loginBox.classList.remove('hidden');
    dashboardBox.classList.add('hidden');
  }
}

function renderAdminTable() {
  const tbody = document.getElementById('adminDevList');
  if (!tbody) return;

  tbody.innerHTML = developments.map((dev, index) => {
    const isAvailable = dev.badge.toLowerCase() === 'disponible';
    return `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-[#fcfaf7] rounded-2xl border border-stone-200">
        <div>
          <h4 class="font-bold text-stone-800 text-sm">${dev.name}</h4>
          <span class="text-[11px] text-stone-500">${dev.location} · ${dev.sizeLabel}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Editar Precio -->
          <div class="flex items-center bg-white border border-stone-200 rounded-xl px-2.5 py-1.5">
            <span class="text-xs font-bold text-stone-400 mr-1">$</span>
            <input 
              type="number" 
              step="5000" 
              min="50000"
              value="${dev.price}" 
              onchange="updateDevPrice(${index}, this.value)"
              class="w-24 text-xs font-bold text-stone-800 focus:outline-none"
            >
          </div>

          <!-- Alternar Estado Disponible / Vendido -->
          <button 
            type="button"
            onclick="toggleDevStatus(${index})"
            class="px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
              isAvailable 
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }"
          >
            ${dev.badge}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function toggleDevStatus(index) {
  const dev = developments[index];
  if (!dev) return;

  const currentlyAvailable = dev.badge.toLowerCase() === 'disponible';
  if (currentlyAvailable) {
    dev.badge = 'Vendido';
    dev.badgeClass = 'bg-rose-600 text-white';
  } else {
    dev.badge = 'Disponible';
    dev.badgeClass = 'bg-emerald-600 text-white';
  }

  saveAndSyncAdmin();
}

function updateDevPrice(index, newPrice) {
  const parsed = parseFloat(newPrice);
  if (isNaN(parsed) || parsed <= 0) return;

  developments[index].price = parsed;
  developments[index].priceLabel = `$${parsed.toLocaleString('es-MX')}`;

  saveAndSyncAdmin();
}

function saveAndSyncAdmin() {
  localStorage.setItem(STORAGE_KEY_KUBO, JSON.stringify(developments));
  renderAdminTable();
  applyAdminChangesToSite();
}

function applyAdminChangesToSite() {
  if (typeof renderDevelopmentCards === 'function') {
    renderDevelopmentCards();
  }
  if (typeof window.refreshSimulator === 'function') {
    window.refreshSimulator();
  }
  if (typeof initMap === 'function') {
    initMap();
  }
}

document.addEventListener('DOMContentLoaded', initAdminPanel);