# ISIS — Industrial IoT & Vibration Monitoring Platform 🚀

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Hardware: ESP32](https://img.shields.io/badge/Hardware-ESP32-red.svg)](https://www.espressif.com/)
[![Sensor: ADXL345](https://img.shields.io/badge/Sensor-ADXL345-blue.svg)](https://www.analog.com/)

**ISIS** is an open-source, edge-to-cloud Industrial IoT (IIoT) telemetry and predictive maintenance platform engineered to monitor real-time mechanical vibration in industrial pumps, rotating equipment, and machinery.

---

## 🌟 Key Features

- **High-Frequency Telemetry:** Continuous 3-axis acceleration sampling ($X, Y, Z$) using ADXL345 accelerometers.
- **Edge Microcontroller Support:** Built-in firmware integration for ESP32 with Wi-Fi batch payload streaming.
- **Harmonic Fault Detection:** Real-time monitoring and visualization of $1\times, 2\times, \text{and } 3\times$ rotational motor frequencies.
- **Fault-Tolerant Edge Parsing:** Automated extraction and RMS computation ($\sqrt{(x^2 + y^2 + z^2) / 3}$) even during network degradation or truncated packet transmissions.
- **Interactive Telemetry Dashboard:** Real-time waveforms, historical trend logging, CSV export, and configurable multi-level threshold alerts (Normal / Warning / Critical).

---

## 🏗️ Architecture & Pipeline

```text
[ Industrial Pump ]
       │
[ ADXL345 Sensor ] ──(I2C / SPI)──> [ ESP32 Microcontroller ]
                                            │ (Wi-Fi Batch Streaming)
                                            ▼
                               [ Ingestion API & Edge Server ]
                                            │ (Live SSE / Polling)
                                            ▼
                              [ ISIS Real-Time Web Dashboard ]
```

---

## 🚀 Getting Started

### Prerequisites
- ESP32 Development Board
- ADXL345 Digital Accelerometer
- Node.js (v18+) & modern browser

### Quick Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/abdulrahmanassem5-png/-nex.git
   cd -nex
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Telemetry Endpoint:**
   - Define your ESP32 ingestion server address in `Settings`.
   - Start the monitoring interface:
   ```bash
   npm run dev
   ```

---

## 🤝 Contributing & Roadmap

Contributions are welcome! Planned improvements include:
- Automated on-edge Fast Fourier Transform (FFT) analysis.
- Multi-station telemetry bridging via MQTT.
- AI-driven anomaly and bearing wear prediction.

---

## 📄 License
This project is licensed under the MIT License.
