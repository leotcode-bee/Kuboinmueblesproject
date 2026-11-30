// ==========================================================================
// SIMULADOR DE FINANCIAMIENTO DIRECTO - KUBO INMUEBLES
// ==========================================================================

function syncSimulatorOptions() {
  const developmentSelect = document.getElementById('developmentSelect');
  if (!developmentSelect || typeof developments === 'undefined') return;

  const previousSelectedId = developmentSelect.dataset.selectedId;

  // Ordenar de menor a mayor precio para mantener claridad visual
  const sortedDevs = [...developments].sort((a, b) => a.price - b.price);

  developmentSelect.innerHTML = sortedDevs.map(dev => {
    const isSold = dev.badge.toLowerCase() === 'vendido';
    const label = isSold
      ? `${dev.name} — VENDIDO`
      : `${dev.name} — $${dev.price.toLocaleString('es-MX')} (${dev.sizeLabel})`;
    return `<option value="${dev.price}" data-id="${dev.id}" ${isSold ? 'disabled' : ''}>${label}</option>`;
  }).join('');

  // Restaurar selección previa si sigue disponible, o elegir el primer disponible
  const availableOptions = Array.from(developmentSelect.options).filter(opt => !opt.disabled);
  const matchingOption = availableOptions.find(opt => opt.dataset.id === previousSelectedId);

  if (matchingOption) {
    matchingOption.selected = true;
  } else if (availableOptions.length > 0) {
    availableOptions[0].selected = true;
  }
}

function initSimulator() {
  const developmentSelect = document.getElementById('developmentSelect');
  const downPaymentInput = document.getElementById('downPaymentInput');
  const termInput = document.getElementById('termInput');

  const priceValue = document.getElementById('priceValue');
  const downPaymentValue = document.getElementById('downPaymentValue');
  const termValue = document.getElementById('termValue');

  const monthlyResult = document.getElementById('monthlyResult');
  const financedAmount = document.getElementById('financedAmount');
  const totalAmount = document.getElementById('totalAmount');

  if (!developmentSelect || !downPaymentInput || !termInput) return;

  syncSimulatorOptions();

  downPaymentInput.classList.add('kubo-slider');
  termInput.classList.add('kubo-slider');

  function updateSliderFill(slider, activeColor = '#bfa37c', inactiveColor = '#382f27') {
    const min = parseFloat(slider.min) || 0;
    const max = parseFloat(slider.max) || 100;
    const val = parseFloat(slider.value);
    const percentage = ((val - min) / (max - min)) * 100;
    slider.style.background = `linear-gradient(to right, ${activeColor} 0%, ${activeColor} ${percentage}%, ${inactiveColor} ${percentage}%, ${inactiveColor} 100%)`;
  }

  function calculateLoan() {
    const selectedOption = developmentSelect.options[developmentSelect.selectedIndex];
    if (selectedOption) {
      developmentSelect.dataset.selectedId = selectedOption.dataset.id || '';
    }

    const price = parseFloat(developmentSelect.value) || 0;
    const downPercent = parseFloat(downPaymentInput.value);
    const months = parseInt(termInput.value, 10);

    const downPaymentPesos = price * (downPercent / 100);
    const principal = price - downPaymentPesos;

    const annualRate = 0.105;
    const monthlyRate = annualRate / 12;

    let monthlyPayment = 0;
    if (monthlyRate > 0) {
      monthlyPayment = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
    } else {
      monthlyPayment = principal / months;
    }

    const totalPaid = (monthlyPayment * months) + downPaymentPesos;

    priceValue.textContent = `$${price.toLocaleString('es-MX')}`;
    downPaymentValue.textContent = `${downPercent}%`;
    termValue.textContent = `${months} meses`;

    monthlyResult.textContent = `$${Math.round(monthlyPayment).toLocaleString('es-MX')}`;
    financedAmount.textContent = `$${Math.round(principal).toLocaleString('es-MX')}`;
    totalAmount.textContent = `$${Math.round(totalPaid).toLocaleString('es-MX')}`;

    updateSliderFill(downPaymentInput);
    updateSliderFill(termInput);
  }

  developmentSelect.addEventListener('change', calculateLoan);
  downPaymentInput.addEventListener('input', calculateLoan);
  termInput.addEventListener('input', calculateLoan);

  // Exponer función global para refrescar desde el panel admin
  window.refreshSimulator = function () {
    syncSimulatorOptions();
    calculateLoan();
  };

  calculateLoan();
}

document.addEventListener('DOMContentLoaded', initSimulator);