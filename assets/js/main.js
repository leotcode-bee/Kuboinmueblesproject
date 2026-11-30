// ==========================================================================
// RENDERIZADO DE TARJETAS Y BUSCADOR AVANZADO - KUBO INMUEBLES
// ==========================================================================

function renderDevelopmentCards(items = developments) {
  const cardsGrid = document.getElementById('cardsGrid');
  if (!cardsGrid) return;

  if (items.length === 0) {
    cardsGrid.innerHTML = `
      <div class="col-span-full text-center py-12 bg-white rounded-3xl border border-stone-200">
        <p class="text-stone-500 text-sm">No se encontraron terrenos con esos filtros. Intenta ampliar tu búsqueda.</p>
      </div>
    `;
    return;
  }

  cardsGrid.innerHTML = items.map(dev => {
    const isSold = dev.badge.toLowerCase() === 'vendido';
    const cardStateClass = isSold ? 'opacity-80 grayscale-[35%]' : '';

    return `
      <article class="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-100 flex flex-col justify-between group ${cardStateClass}">
        <div>
          <div class="relative h-56 overflow-hidden bg-stone-200">
            <img 
              src="${dev.image}" 
              alt="${dev.name}" 
              onerror="this.src='https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop'"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            >
            <span class="absolute top-4 left-4 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow ${dev.badgeClass}">
              ${dev.badge}
            </span>
            <button 
              onclick="goToMapDevelopment('${dev.id}')"
              class="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 hover:bg-brand-gold text-stone-800 hover:text-white flex items-center justify-center shadow transition cursor-pointer"
              title="Ver en mapa interactivo"
            >
              <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="p-6">
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="flex items-center gap-1.5 text-xs text-stone-400 font-medium">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-brand-gold"></i>
                <span>${dev.location}</span>
              </div>
              <img 
                src="${dev.logo}" 
                alt="Logo ${dev.name}" 
                onerror="this.style.display='none'"
                class="h-7 w-auto object-contain rounded"
              >
            </div>

            <h3 class="font-serif text-2xl font-bold text-stone-900 mb-2">${dev.name}</h3>
            <p class="text-xs text-stone-600 leading-relaxed mb-5">${dev.description}</p>
          </div>
        </div>

        <div class="px-6 pb-6 pt-4 border-t border-stone-100 flex items-center justify-between">
          <div>
            <span class="block text-[10px] uppercase tracking-wider text-stone-400 font-semibold">Inversión desde</span>
            <span class="text-lg font-extrabold text-brand-gold">${dev.priceLabel}</span>
          </div>
          <div class="text-right">
            <span class="block text-[10px] uppercase tracking-wider text-stone-400 font-semibold">Superficie</span>
            <span class="text-xs font-bold text-stone-700">${dev.sizeLabel}</span>
          </div>
        </div>
      </article>
    `;
  }).join('');

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function goToMapDevelopment(devId) {
  const section = document.getElementById('ubicacion');
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
  if (typeof selectMapDevelopment === 'function') {
    selectMapDevelopment(devId);
  }
}

function initSearchFilter() {
  const searchForm = document.getElementById('searchForm');
  if (!searchForm) return;

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const devFilter = document.getElementById('filterDevelopment').value;
    const priceFilter = document.getElementById('filterPrice').value;
    const sizeFilter = document.getElementById('filterSize').value;

    const filtered = developments.filter(dev => {
      const matchDev = devFilter === 'all' || dev.id === devFilter;

      let matchPrice = true;
      if (priceFilter === 'under-180') matchPrice = dev.price < 180000;
      else if (priceFilter === '180-220') matchPrice = dev.price >= 180000 && dev.price <= 220000;
      else if (priceFilter === 'over-220') matchPrice = dev.price > 220000;

      let matchSize = true;
      if (sizeFilter === '160-200') matchSize = dev.size >= 160 && dev.size <= 200;
      else if (sizeFilter === '200-plus') matchSize = dev.size > 200;

      return matchDev && matchPrice && matchSize;
    });

    renderDevelopmentCards(filtered);

    const catalogSection = document.getElementById('fraccionamientos');
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderDevelopmentCards();
  initSearchFilter();
});