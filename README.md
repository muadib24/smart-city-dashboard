<p align="center">
  <img src="https://img.shields.io/badge/Smart%20City-IoT%20Dashboard-00d4ff?style=for-the-badge&logo=city&logoColor=white" alt="Smart City Dashboard">
</p>

<h1 align="center">🏙️ Smart City IoT Dashboard</h1>

<p align="center">
  Real-time IoT sensor data visualization for smart city management
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue?style=flat-square" alt="Version">
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Chart.js-FF6384?style=flat-square&logo=chartdotjs&logoColor=white" alt="Chart.js">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker">
  <img src="https://img.shields.io/badge/MQTT-660066?style=flat-square&logo=eclipsemosquitto&logoColor=white" alt="MQTT">
  <img src="https://img.shields.io/badge/InfluxDB-22ADF6?style=flat-square&logo=influxdb&logoColor=white" alt="InfluxDB">
</p>

---

## Overview

A modern, real-time dashboard for monitoring smart city IoT infrastructure. This project demonstrates how urban sensor networks can be visualized to support data-driven city management decisions across air quality, traffic, energy, and water systems.

Built as a lightweight, zero-dependency frontend (Chart.js via CDN) with simulated sensor data that mirrors realistic urban patterns — rush-hour traffic spikes, solar energy curves, daily water consumption cycles, and air quality fluctuations.

<p align="center">
  <img src="docs/screenshots/dashboard-preview.png" alt="Dashboard Preview" width="900">
  <br>
  <em>Dashboard preview — real-time KPIs, interactive charts, and IoT alerts</em>
</p>

## Features

- **Real-Time KPI Monitoring** — Air Quality Index, Traffic Flow, Energy Consumption, Water Usage
- **Interactive Charts** — 4 live-updating visualizations with smooth transitions
- **IoT Event Alerts** — Simulated sensor events (thresholds, outages, anomalies)
- **Dark Theme UI** — Professional dark navy interface optimized for control rooms
- **Responsive Design** — Works on desktop monitors, tablets, and mobile devices
- **Zero Build Step** — Open `index.html` in any browser to run
- **Realistic Data Patterns** — Time-of-day aware simulation (rush hours, solar peaks, etc.)
- **Production-Ready Architecture** — Docker Compose with MQTT, InfluxDB, and Grafana

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Charts | Chart.js 4.x (CDN) |
| IoT Protocol | MQTT (Eclipse Mosquitto) |
| Time-Series DB | InfluxDB 2.x |
| Visualization | Grafana (alternative) |
| Containerization | Docker & Docker Compose |
| Web Server | Nginx |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  VISUALIZATION LAYER                │
│            Smart City IoT Dashboard (this)           │
├─────────────────────────────────────────────────────┤
│                  ANALYTICS LAYER                     │
│         Anomaly Detection · ML Predictions           │
├─────────────────────────────────────────────────────┤
│                   STORAGE LAYER                      │
│            InfluxDB · Data Lake · Cache              │
├─────────────────────────────────────────────────────┤
│                 INGESTION LAYER                      │
│         MQTT Broker · Stream Processing              │
├─────────────────────────────────────────────────────┤
│                  SENSOR LAYER                        │
│     Air Quality · Traffic · Energy · Water Meters    │
│        MQTT · CoAP · LoRaWAN · HTTP REST             │
└─────────────────────────────────────────────────────┘
```

See [docs/architecture.md](docs/architecture.md) for detailed architecture documentation.

## Quick Start

### Option 1: Static Dashboard (No Dependencies)

```bash
# Clone the repository
git clone https://github.com/jcolladon/smart-city-dashboard.git
cd smart-city-dashboard

# Open in browser
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

### Option 2: Docker (Full IoT Stack)

```bash
# Start all services
docker-compose up -d

# Dashboard:  http://localhost:8080
# Grafana:    http://localhost:3000 (admin/admin)
# InfluxDB:   http://localhost:8086
# MQTT:       localhost:1883
```

## Project Structure

```
smart-city-dashboard/
├── index.html              # Main dashboard page
├── src/
│   ├── data-simulator.js   # IoT sensor data simulation
│   └── dashboard.js        # Chart initialization & update logic
├── docs/
│   ├── architecture.md     # System architecture documentation
│   └── screenshots/        # Dashboard screenshots
├── docker-compose.yml      # Full IoT infrastructure stack
├── .gitignore
└── README.md
```

## Configuration

The data simulator generates realistic patterns based on time of day:

| Sensor | Peak Pattern | Update Interval |
|--------|-------------|-----------------|
| Air Quality (PM2.5, CO2, NO2) | Morning/evening rush | 3 seconds |
| Traffic Counters | 8-9 AM, 5-7 PM rush | 3 seconds |
| Energy (Solar/Wind/Grid) | Solar peak at noon | 3 seconds |
| Water Flow | Morning 7-9 AM, evening 6-8 PM | 3 seconds |

## Extending with Real Sensors

To connect real IoT devices, replace the data simulator with MQTT subscriptions:

```javascript
const client = mqtt.connect('ws://localhost:9001');
client.subscribe('city/sensors/#');
client.on('message', (topic, payload) => {
  const data = JSON.parse(payload.toString());
  updateDashboard(topic, data);
});
```

## Author

**Javier Colladon** — JFC Consultoría Estratégica

Specializing in Smart Cities, IoT, Artificial Intelligence, and Cloud Architecture.

## License

This project is licensed under the MIT License.

<p align="center">
  <img src="https://img.shields.io/badge/MIT-License-green?style=for-the-badge" alt="MIT License">
</p>
