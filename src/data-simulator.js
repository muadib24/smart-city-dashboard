/**
 * Smart City IoT Data Simulator
 *
 * Generates realistic time-series sensor data with daily patterns
 * for air quality, traffic, energy, and water systems.
 */

const DataSimulator = (() => {
  const ZONES = ['Centro', 'Norte', 'Sur', 'Este', 'Oeste'];

  const ALERT_TYPES = [
    { type: 'warning', icon: '⚠️', messages: [
      'Sensor PM2.5 Zona Centro: umbral superado (>150 µg/m³)',
      'Tráfico congestionado en Av. Principal — velocidad <10 km/h',
      'Consumo eléctrico pico detectado en Zona Norte',
      'Nivel de NO2 elevado cerca de intersección Sur-12',
      'Presión de agua baja en sector Este — verificar bombas',
    ]},
    { type: 'critical', icon: '🔴', messages: [
      'Sensor offline: Estación meteorológica Zona Oeste',
      'Fuga de agua detectada en tubería principal sector Sur',
      'Fallo en inversor solar — planta fotovoltaica #3',
      'Semáforo fuera de servicio: cruce Av. Libertad / Calle 9',
      'Corte eléctrico parcial reportado en Zona Centro',
    ]},
    { type: 'info', icon: 'ℹ️', messages: [
      'Mantenimiento programado: sensores Zona Norte (22:00-02:00)',
      'Actualización de firmware completada en 12 dispositivos',
      'Nuevo sensor de calidad de aire instalado en parque central',
      'Calibración automática completada — estación tráfico #7',
      'Reporte diario de energía generado exitosamente',
    ]},
    { type: 'success', icon: '✅', messages: [
      'Calidad del aire mejorada: AQI bajó a nivel "Bueno"',
      'Tráfico normalizado en todas las zonas',
      'Meta de generación solar diaria alcanzada (105%)',
      'Consumo de agua dentro de parámetros normales',
      'Todos los sensores operativos — cobertura 100%',
    ]},
  ];

  function currentHourFraction() {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function noise(amplitude) {
    return (Math.random() - 0.5) * 2 * amplitude;
  }

  /**
   * Daily pattern curve: peaks at specified hours.
   * Returns 0..1 based on proximity to peak hours.
   */
  function dailyCurve(hour, peaks, spread) {
    let max = 0;
    for (const peak of peaks) {
      const dist = Math.min(Math.abs(hour - peak), 24 - Math.abs(hour - peak));
      const val = Math.exp(-(dist * dist) / (2 * spread * spread));
      if (val > max) max = val;
    }
    return max;
  }

  function generateAirQuality() {
    const hour = currentHourFraction();
    const rushFactor = dailyCurve(hour, [8.5, 18], 2);
    const nightFactor = dailyCurve(hour, [3], 3);

    const pm25 = clamp(25 + rushFactor * 110 + noise(15) - nightFactor * 15, 5, 200);
    const co2 = clamp(380 + rushFactor * 120 + noise(20) - nightFactor * 30, 350, 550);
    const no2 = clamp(15 + rushFactor * 55 + noise(8) - nightFactor * 10, 3, 90);

    const aqi = Math.round(clamp(pm25 * 1.2 + no2 * 0.4 + (co2 - 380) * 0.15, 0, 300));

    let aqiLevel, aqiColor;
    if (aqi <= 50) { aqiLevel = 'Bueno'; aqiColor = '#00e676'; }
    else if (aqi <= 100) { aqiLevel = 'Moderado'; aqiColor = '#ffeb3b'; }
    else if (aqi <= 150) { aqiLevel = 'Dañino (sensibles)'; aqiColor = '#ff9100'; }
    else if (aqi <= 200) { aqiLevel = 'Dañino'; aqiColor = '#ff5252'; }
    else { aqiLevel = 'Muy dañino'; aqiColor = '#b71c1c'; }

    return {
      pm25: Math.round(pm25 * 10) / 10,
      co2: Math.round(co2),
      no2: Math.round(no2 * 10) / 10,
      aqi,
      aqiLevel,
      aqiColor,
      timestamp: new Date(),
    };
  }

  function generateAirQualityHistory(hours) {
    const now = new Date();
    const data = { labels: [], pm25: [], co2: [], no2: [] };

    for (let i = hours; i >= 0; i--) {
      const t = new Date(now.getTime() - i * 3600000);
      const h = t.getHours() + t.getMinutes() / 60;
      const rush = dailyCurve(h, [8.5, 18], 2);
      const night = dailyCurve(h, [3], 3);

      data.labels.push(t.getHours().toString().padStart(2, '0') + ':00');
      data.pm25.push(Math.round(clamp(25 + rush * 110 + noise(12) - night * 15, 5, 200)));
      data.co2.push(Math.round(clamp(380 + rush * 120 + noise(15) - night * 30, 350, 550)));
      data.no2.push(Math.round(clamp(15 + rush * 55 + noise(6) - night * 10, 3, 90)));
    }
    return data;
  }

  function generateTraffic() {
    const hour = currentHourFraction();
    const rush = dailyCurve(hour, [8.5, 13, 18], 1.5);
    const nightDrop = dailyCurve(hour, [3], 3);

    const zones = {};
    let total = 0;
    ZONES.forEach(zone => {
      const base = zone === 'Centro' ? 1800 : 1200;
      const multiplier = zone === 'Centro' ? 1.4 : 1.0;
      const vol = Math.round(clamp(
        base * (0.3 + rush * 0.7 * multiplier) - nightDrop * base * 0.6 + noise(150),
        50, 3500
      ));
      zones[zone] = vol;
      total += vol;
    });

    return {
      zones,
      total,
      avgSpeed: Math.round(clamp(60 - rush * 35 + nightDrop * 20 + noise(5), 8, 80)),
      timestamp: new Date(),
    };
  }

  function generateEnergy() {
    const hour = currentHourFraction();
    const solarCurve = dailyCurve(hour, [13], 3);
    const daylight = hour >= 6.5 && hour <= 19.5;

    const solar = daylight ? Math.round(clamp(solarCurve * 420 + noise(30), 0, 480)) : 0;
    const wind = Math.round(clamp(80 + noise(40) + dailyCurve(hour, [15, 4], 4) * 60, 10, 200));
    const demand = Math.round(clamp(
      500 + dailyCurve(hour, [10, 14, 20], 2.5) * 400 + noise(40),
      250, 1000
    ));
    const grid = Math.max(0, demand - solar - wind);
    const gas = Math.round(clamp(demand * 0.08 + noise(10), 5, 120));

    const totalGeneration = solar + wind + grid + gas;
    return {
      solar,
      wind,
      grid,
      gas,
      demand,
      totalGeneration,
      renewablePercent: Math.round(((solar + wind) / totalGeneration) * 100),
      timestamp: new Date(),
    };
  }

  function generateWaterHistory(days) {
    const now = new Date();
    const data = { labels: [], consumption: [], target: [] };

    for (let i = days; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const base = isWeekend ? 14000 : 18500;

      data.labels.push(dayNames[d.getDay()]);
      data.consumption.push(Math.round(base + noise(2500)));
      data.target.push(17000);
    }
    return data;
  }

  function generateWater() {
    const hour = currentHourFraction();
    const morningPeak = dailyCurve(hour, [7.5], 1.5);
    const eveningPeak = dailyCurve(hour, [19], 1.5);
    const usage = dailyCurve(hour, [7.5, 12, 19], 2);

    const flowRate = Math.round(clamp(
      120 + (morningPeak + eveningPeak) * 280 + noise(30),
      30, 500
    ));
    const dailyTotal = Math.round(clamp(16000 + usage * 4000 + noise(1000), 10000, 24000));
    const pressure = Math.round(clamp(4.2 - usage * 1.2 + noise(0.3), 2.0, 5.5) * 10) / 10;

    return {
      flowRate,
      dailyTotal,
      pressure,
      timestamp: new Date(),
    };
  }

  function generateAlerts(count) {
    const alerts = [];
    for (let i = 0; i < count; i++) {
      const category = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
      const message = category.messages[Math.floor(Math.random() * category.messages.length)];
      const minutesAgo = Math.floor(Math.random() * 120);
      const time = new Date(Date.now() - minutesAgo * 60000);

      alerts.push({
        type: category.type,
        icon: category.icon,
        message,
        time,
        timeAgo: minutesAgo < 1 ? 'Ahora' :
                 minutesAgo < 60 ? `Hace ${minutesAgo} min` :
                 `Hace ${Math.floor(minutesAgo / 60)}h ${minutesAgo % 60}min`,
      });
    }
    return alerts.sort((a, b) => b.time - a.time);
  }

  function generateSingleAlert() {
    const category = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
    const message = category.messages[Math.floor(Math.random() * category.messages.length)];
    return {
      type: category.type,
      icon: category.icon,
      message,
      time: new Date(),
      timeAgo: 'Ahora',
    };
  }

  return {
    generateAirQuality,
    generateAirQualityHistory,
    generateTraffic,
    generateEnergy,
    generateWater,
    generateWaterHistory,
    generateAlerts,
    generateSingleAlert,
    ZONES,
  };
})();
