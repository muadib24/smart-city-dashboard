/**
 * Smart City Dashboard — Main Controller
 *
 * Initializes Chart.js visualizations, manages KPI cards,
 * and orchestrates real-time data refresh cycles.
 */

const Dashboard = (() => {
  let airChart, trafficChart, energyChart, waterChart;
  let alerts = [];
  const MAX_ALERTS = 10;
  const REFRESH_MS = 3000;

  const COLORS = {
    cyan: '#00d4ff',
    cyanAlpha: 'rgba(0, 212, 255, 0.15)',
    green: '#00e676',
    greenAlpha: 'rgba(0, 230, 118, 0.15)',
    orange: '#ff9100',
    orangeAlpha: 'rgba(255, 145, 0, 0.15)',
    purple: '#b388ff',
    purpleAlpha: 'rgba(179, 136, 255, 0.15)',
    red: '#ff5252',
    yellow: '#ffeb3b',
    gridColor: 'rgba(255, 255, 255, 0.06)',
    labelColor: 'rgba(255, 255, 255, 0.5)',
    cardBg: '#1a2332',
  };

  const chartDefaults = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 600, easing: 'easeInOutQuart' },
    plugins: {
      legend: {
        labels: { color: COLORS.labelColor, padding: 16, usePointStyle: true, pointStyleWidth: 8, font: { size: 11 } }
      },
      tooltip: {
        backgroundColor: '#1a2332',
        titleColor: '#fff',
        bodyColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      }
    },
    scales: {
      x: { grid: { color: COLORS.gridColor }, ticks: { color: COLORS.labelColor, font: { size: 10 } } },
      y: { grid: { color: COLORS.gridColor }, ticks: { color: COLORS.labelColor, font: { size: 10 } } },
    }
  };

  function initAirChart() {
    const ctx = document.getElementById('airChart').getContext('2d');
    const history = DataSimulator.generateAirQualityHistory(24);

    airChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: history.labels,
        datasets: [
          {
            label: 'PM2.5 (µg/m³)',
            data: history.pm25,
            borderColor: COLORS.cyan,
            backgroundColor: COLORS.cyanAlpha,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            borderWidth: 2,
          },
          {
            label: 'CO₂ (ppm)',
            data: history.co2,
            borderColor: COLORS.green,
            backgroundColor: 'transparent',
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            borderWidth: 2,
            yAxisID: 'y1',
          },
          {
            label: 'NO₂ (ppb)',
            data: history.no2,
            borderColor: COLORS.orange,
            backgroundColor: 'transparent',
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            borderWidth: 2,
          },
        ]
      },
      options: {
        ...chartDefaults,
        scales: {
          ...chartDefaults.scales,
          y: { ...chartDefaults.scales.y, position: 'left', title: { display: true, text: 'PM2.5 / NO₂', color: COLORS.labelColor, font: { size: 10 } } },
          y1: { ...chartDefaults.scales.y, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'CO₂ (ppm)', color: COLORS.labelColor, font: { size: 10 } } },
        },
        plugins: {
          ...chartDefaults.plugins,
          title: { display: true, text: 'Calidad del Aire — Últimas 24h', color: '#fff', font: { size: 14, weight: '600' }, padding: { bottom: 16 } },
        }
      }
    });
  }

  function initTrafficChart() {
    const ctx = document.getElementById('trafficChart').getContext('2d');
    const traffic = DataSimulator.generateTraffic();

    trafficChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: DataSimulator.ZONES,
        datasets: [{
          label: 'Vehículos / hora',
          data: DataSimulator.ZONES.map(z => traffic.zones[z]),
          backgroundColor: [
            COLORS.cyan, COLORS.green, COLORS.orange, COLORS.purple, COLORS.yellow
          ],
          borderColor: [
            COLORS.cyan, COLORS.green, COLORS.orange, COLORS.purple, COLORS.yellow
          ],
          borderWidth: 1,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        ...chartDefaults,
        plugins: {
          ...chartDefaults.plugins,
          title: { display: true, text: 'Volumen de Tráfico por Zona', color: '#fff', font: { size: 14, weight: '600' }, padding: { bottom: 16 } },
          legend: { display: false },
        },
        scales: {
          ...chartDefaults.scales,
          y: { ...chartDefaults.scales.y, beginAtZero: true, title: { display: true, text: 'Vehículos/h', color: COLORS.labelColor, font: { size: 10 } } },
        }
      }
    });
  }

  function initEnergyChart() {
    const ctx = document.getElementById('energyChart').getContext('2d');
    const energy = DataSimulator.generateEnergy();

    energyChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Solar', 'Eólica', 'Red Eléctrica', 'Gas'],
        datasets: [{
          data: [energy.solar, energy.wind, energy.grid, energy.gas],
          backgroundColor: [
            COLORS.yellow, COLORS.cyan, COLORS.orange, COLORS.purple
          ],
          borderColor: '#1a2332',
          borderWidth: 3,
          hoverOffset: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: chartDefaults.animation,
        cutout: '60%',
        plugins: {
          ...chartDefaults.plugins,
          title: { display: true, text: 'Distribución de Energía (MW)', color: '#fff', font: { size: 14, weight: '600' }, padding: { bottom: 16 } },
        }
      }
    });
  }

  function initWaterChart() {
    const ctx = document.getElementById('waterChart').getContext('2d');
    const history = DataSimulator.generateWaterHistory(7);

    waterChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: history.labels,
        datasets: [
          {
            label: 'Consumo (m³)',
            data: history.consumption,
            borderColor: COLORS.cyan,
            backgroundColor: COLORS.cyanAlpha,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 7,
            pointBackgroundColor: COLORS.cyan,
            borderWidth: 2,
          },
          {
            label: 'Meta diaria',
            data: history.target,
            borderColor: COLORS.orange,
            borderDash: [6, 4],
            backgroundColor: 'transparent',
            pointRadius: 0,
            borderWidth: 2,
          }
        ]
      },
      options: {
        ...chartDefaults,
        plugins: {
          ...chartDefaults.plugins,
          title: { display: true, text: 'Consumo de Agua — Últimos 7 Días', color: '#fff', font: { size: 14, weight: '600' }, padding: { bottom: 16 } },
        },
        scales: {
          ...chartDefaults.scales,
          y: { ...chartDefaults.scales.y, beginAtZero: false, title: { display: true, text: 'm³', color: COLORS.labelColor, font: { size: 10 } } },
        }
      }
    });
  }

  function updateKPIs() {
    const air = DataSimulator.generateAirQuality();
    const traffic = DataSimulator.generateTraffic();
    const energy = DataSimulator.generateEnergy();
    const water = DataSimulator.generateWater();

    animateValue('kpi-aqi-value', air.aqi);
    document.getElementById('kpi-aqi-label').textContent = air.aqiLevel;
    document.getElementById('kpi-aqi-value').style.color = air.aqiColor;

    animateValue('kpi-traffic-value', traffic.total);
    document.getElementById('kpi-traffic-label').textContent = `Vel. promedio: ${traffic.avgSpeed} km/h`;

    animateValue('kpi-energy-value', energy.demand);
    document.getElementById('kpi-energy-label').textContent = `${energy.renewablePercent}% renovable`;

    animateValue('kpi-water-value', water.flowRate);
    document.getElementById('kpi-water-label').textContent = `Presión: ${water.pressure} bar`;

    return { air, traffic, energy, water };
  }

  function animateValue(elementId, newValue) {
    const el = document.getElementById(elementId);
    const current = parseInt(el.textContent.replace(/\D/g, '')) || 0;
    const diff = newValue - current;
    const steps = 15;
    const stepValue = diff / steps;
    let step = 0;

    function tick() {
      step++;
      if (step >= steps) {
        el.textContent = newValue.toLocaleString('es-AR');
        return;
      }
      el.textContent = Math.round(current + stepValue * step).toLocaleString('es-AR');
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function updateCharts(data) {
    const airHistory = DataSimulator.generateAirQualityHistory(24);
    airChart.data.labels = airHistory.labels;
    airChart.data.datasets[0].data = airHistory.pm25;
    airChart.data.datasets[1].data = airHistory.co2;
    airChart.data.datasets[2].data = airHistory.no2;
    airChart.update('none');

    const zones = DataSimulator.ZONES.map(z => data.traffic.zones[z]);
    trafficChart.data.datasets[0].data = zones;
    trafficChart.update();

    energyChart.data.datasets[0].data = [
      data.energy.solar, data.energy.wind, data.energy.grid, data.energy.gas
    ];
    energyChart.update();

    const waterHistory = DataSimulator.generateWaterHistory(7);
    waterChart.data.labels = waterHistory.labels;
    waterChart.data.datasets[0].data = waterHistory.consumption;
    waterChart.update('none');
  }

  function addAlert(alert) {
    alerts.unshift(alert);
    if (alerts.length > MAX_ALERTS) alerts.pop();
    renderAlerts();
  }

  function renderAlerts() {
    const container = document.getElementById('alerts-list');
    container.innerHTML = alerts.map((a, i) => `
      <div class="alert-item alert-${a.type}" style="animation-delay: ${i * 0.03}s">
        <span class="alert-icon">${a.icon}</span>
        <div class="alert-content">
          <p class="alert-message">${a.message}</p>
          <span class="alert-time">${a.timeAgo}</span>
        </div>
      </div>
    `).join('');
  }

  function updateTimestamp() {
    const now = new Date();
    const formatted = now.toLocaleString('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    document.getElementById('last-update').textContent = `Última actualización: ${formatted}`;
  }

  function startStatusIndicator() {
    const dot = document.getElementById('status-dot');
    setInterval(() => {
      dot.style.opacity = dot.style.opacity === '0.3' ? '1' : '0.3';
    }, 1000);
  }

  function init() {
    Chart.defaults.font.family = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";

    initAirChart();
    initTrafficChart();
    initEnergyChart();
    initWaterChart();

    alerts = DataSimulator.generateAlerts(8);
    renderAlerts();

    const data = updateKPIs();
    updateTimestamp();
    startStatusIndicator();

    setInterval(() => {
      const data = updateKPIs();
      updateCharts(data);
      updateTimestamp();

      if (Math.random() < 0.4) {
        addAlert(DataSimulator.generateSingleAlert());
      }
    }, REFRESH_MS);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Dashboard.init);
