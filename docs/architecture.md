# Smart City IoT Dashboard — Architecture

## System Overview

This document describes the end-to-end architecture for a Smart City IoT platform, from physical sensors to the visualization layer. The design follows a layered approach that decouples data collection, processing, storage, and presentation.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        VISUALIZATION LAYER                              │
│                                                                         │
│  ┌─────────────────────┐   ┌─────────────────────┐                      │
│  │  Smart City Dashboard│   │   Grafana Dashboards │                     │
│  │  (this project)      │   │   (advanced ops)     │                     │
│  │  - Real-time KPIs    │   │   - Custom queries   │                     │
│  │  - Chart.js charts   │   │   - Alert rules      │                     │
│  │  - Alert feed        │   │   - Report export    │                     │
│  └────────┬─────────────┘   └────────┬─────────────┘                     │
│           │ HTTP/REST/WebSocket       │ HTTP                             │
├───────────┴──────────────────────────┴──────────────────────────────────┤
│                        ANALYTICS LAYER                                   │
│                                                                         │
│  ┌────────────────┐  ┌─────────────────┐  ┌──────────────────┐          │
│  │ Anomaly        │  │ Prediction      │  │ Pattern          │          │
│  │ Detection      │  │ Models          │  │ Recognition      │          │
│  │                │  │                 │  │                  │          │
│  │ - Z-score      │  │ - Traffic LSTM  │  │ - Usage trends   │          │
│  │ - Isolation    │  │ - Energy ARIMA  │  │ - Seasonal       │          │
│  │   Forest       │  │ - Water demand  │  │   decomposition  │          │
│  │ - Threshold    │  │   forecast      │  │ - Correlation    │          │
│  │   alerts       │  │                 │  │   analysis       │          │
│  └───────┬────────┘  └───────┬─────────┘  └───────┬──────────┘          │
│          └───────────────────┴─────────────────────┘                     │
│                              │                                           │
├──────────────────────────────┴──────────────────────────────────────────┤
│                         STORAGE LAYER                                    │
│                                                                         │
│  ┌─────────────────┐  ┌──────────────────┐  ┌──────────────────┐        │
│  │ InfluxDB        │  │ PostgreSQL       │  │ Redis            │        │
│  │ (Time-Series)   │  │ (Metadata)       │  │ (Cache/Pub-Sub)  │        │
│  │                 │  │                  │  │                  │        │
│  │ - Sensor data   │  │ - Device catalog │  │ - Latest values  │        │
│  │ - Metrics       │  │ - Zone configs   │  │ - Session state  │        │
│  │ - Aggregations  │  │ - Alert rules    │  │ - Real-time feed │        │
│  │ - Retention:30d │  │ - User accounts  │  │ - TTL: 1h        │        │
│  └─────────────────┘  └──────────────────┘  └──────────────────┘        │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                       INGESTION LAYER                                    │
│                                                                         │
│  ┌────────────────────┐  ┌─────────────────────────────────────┐        │
│  │ MQTT Broker        │  │ Stream Processor                    │        │
│  │ (Eclipse Mosquitto) │  │                                     │        │
│  │                    │  │ ┌───────────┐  ┌──────────────────┐ │        │
│  │ Topics:            │  │ │ Validator │→ │ Transformer      │ │        │
│  │ city/sensors/air/* │  │ │ - Schema  │  │ - Unit convert   │ │        │
│  │ city/sensors/trfk/*│  │ │ - Range   │  │ - Geo-enrich     │ │        │
│  │ city/sensors/nrg/* │  │ │ - Auth    │  │ - Aggregate      │ │        │
│  │ city/sensors/h2o/* │  │ └───────────┘  └──────────────────┘ │        │
│  │ city/alerts/*      │  │                                     │        │
│  └────────┬───────────┘  └──────────────────┬──────────────────┘        │
│           │                                  │                           │
├───────────┴──────────────────────────────────┴──────────────────────────┤
│                        SENSOR LAYER (Edge)                               │
│                                                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │ Air Quality  │ │ Traffic      │ │ Energy       │ │ Water        │   │
│  │ Sensors      │ │ Counters     │ │ Meters       │ │ Flow Meters  │   │
│  │              │ │              │ │              │ │              │   │
│  │ PM2.5, CO₂  │ │ Inductive    │ │ Smart Grid   │ │ Ultrasonic   │   │
│  │ NO₂, O₃     │ │ Loops, CCTV  │ │ Inverters    │ │ Pressure     │   │
│  │ Temp, Humid  │ │ Radar        │ │ CT Clamps    │ │ Level        │   │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └──────┬───────┘   │
│         │                │                │                │            │
│     [MQTT/CoAP]    [MQTT/HTTP]     [Modbus/MQTT]    [LoRaWAN/MQTT]     │
│         │                │                │                │            │
│  ┌──────┴────────────────┴────────────────┴────────────────┴───────┐    │
│  │                    Edge Gateway (Raspberry Pi / Industrial PC)   │    │
│  │              Protocol translation, local buffering, TLS          │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## Layer Details

### 1. Sensor Layer (Edge Devices)

Physical IoT devices deployed across the city infrastructure.

| Sensor Type | Measurements | Protocol | Update Frequency |
|------------|-------------|----------|-----------------|
| Air Quality Station | PM2.5, PM10, CO₂, NO₂, O₃, temperature, humidity | MQTT over TLS | Every 30 seconds |
| Traffic Counter | Vehicle count, speed, classification (car/truck/bus) | MQTT / HTTP REST | Every 10 seconds |
| Smart Energy Meter | Active/reactive power, voltage, frequency, power factor | Modbus RTU → MQTT | Every 15 seconds |
| Water Flow Meter | Flow rate (L/min), pressure (bar), cumulative volume | LoRaWAN → MQTT | Every 60 seconds |

**Edge Gateways** aggregate data from multiple sensors, perform protocol translation (CoAP → MQTT, Modbus → MQTT, LoRaWAN → MQTT), apply local buffering for network resilience, and encrypt payloads using TLS 1.3.

### 2. Data Ingestion Layer

**MQTT Broker (Eclipse Mosquitto)**

The central message broker receives all sensor telemetry using a structured topic hierarchy:

```
city/sensors/{type}/{zone_id}/{device_id}
city/alerts/{severity}/{zone_id}
city/commands/{device_id}
```

Key features:
- QoS levels: 0 for high-frequency telemetry, 1 for alerts, 2 for commands
- Persistent sessions for guaranteed delivery
- Bridge support for multi-site federation
- WebSocket listener for browser-based clients

**Stream Processor**

A lightweight stream processing layer (Node.js or Apache Kafka Streams) that:
- Validates incoming payloads against JSON schemas
- Checks value ranges for data quality
- Converts units to standard formats
- Enriches with geospatial metadata
- Computes rolling aggregates (5min, 1h, 24h)
- Triggers threshold-based alerts

### 3. Storage Layer

**InfluxDB (Time-Series)**
- Primary store for all sensor telemetry
- Measurement schemas per sensor type
- Continuous queries for downsampling
- 30-day retention for raw data, 1-year for aggregated
- Flux query language for analytics

**PostgreSQL (Relational)**
- Device registry and metadata
- Zone/district configuration
- Alert rule definitions
- User accounts and permissions
- Audit logs

**Redis (Cache & Pub/Sub)**
- Latest sensor values cache (sub-second reads)
- Real-time WebSocket feed backing
- Session state for dashboard users
- Rate limiting for API endpoints

### 4. Analytics Layer

**Anomaly Detection**
- Statistical methods: Z-score, moving average deviation
- Machine learning: Isolation Forest for multivariate anomalies
- Rule-based: configurable thresholds per sensor type and zone
- Output: anomaly score + alert classification

**Prediction Models**
- Traffic: LSTM neural network trained on historical patterns
- Energy: ARIMA/Prophet for demand forecasting, solar output prediction
- Water: regression models for demand forecast based on weather + calendar
- Models retrained weekly with latest data

**Pattern Recognition**
- Seasonal decomposition of time series
- Cross-sensor correlation analysis (e.g., traffic → air quality)
- Usage trend detection for capacity planning
- Event detection (festivals, weather events, incidents)

### 5. Visualization Layer (This Dashboard)

The frontend dashboard provides real-time monitoring through:

**KPI Cards** — Headline metrics with color-coded status:
- Air Quality Index (AQI) with health category
- Total traffic volume with average speed
- Energy demand with renewable percentage
- Water flow rate with system pressure

**Interactive Charts** — Chart.js-powered visualizations:
- 24-hour air quality time series (multi-axis)
- Traffic volume bar chart by city zone
- Energy mix doughnut chart
- 7-day water consumption trend with targets

**Alert Feed** — Chronological list of IoT events:
- Color-coded by severity (info, warning, critical, success)
- Auto-refreshes with newest events on top
- Maximum 10 visible, older events archived

**Data Flow:**
```
Simulated data (data-simulator.js)
        │
        ▼
  Dashboard controller (dashboard.js)
        │
        ├──→ KPI card DOM updates (animated counters)
        ├──→ Chart.js instances (.update())
        └──→ Alert list render (innerHTML)
```

In a production deployment, `data-simulator.js` would be replaced by:
- WebSocket connection to a real-time API server
- MQTT.js client subscribing to broker via WebSocket
- REST polling against an API backed by InfluxDB queries

## Communication Protocols

| Protocol | Use Case | Port | Transport |
|----------|---------|------|-----------|
| MQTT 3.1.1 | Sensor telemetry, commands | 1883 (TCP), 8883 (TLS) | TCP |
| MQTT over WS | Browser-based MQTT clients | 9001 | WebSocket |
| CoAP | Low-power constrained devices | 5683 (UDP) | UDP/DTLS |
| LoRaWAN | Long-range low-power sensors | - | Sub-GHz RF |
| HTTP REST | API queries, management | 443 | TCP/TLS |
| WebSocket | Real-time dashboard updates | 443 | TCP/TLS |

## Deployment

The platform can be deployed using Docker Compose (development) or Kubernetes (production):

```
Development:  docker-compose up -d
Production:   kubectl apply -f k8s/
```

See `docker-compose.yml` in the project root for the development stack definition.

## Security Considerations

- All external communications encrypted with TLS 1.3
- MQTT broker requires client certificate authentication
- API endpoints protected with JWT tokens
- Network segmentation between IoT, processing, and user-facing layers
- Sensor firmware updates signed and verified
- Regular vulnerability scanning of container images

---

*Architecture designed by Javier Colladon — JFC Consultoría Estratégica*
