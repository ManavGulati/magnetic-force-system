import { useEffect, useState } from "react";
import io from "socket.io-client";
import { Line, Scatter } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip
);

const socket = io("http://localhost:5000");

function App() {
  const [currentData, setCurrentData] = useState({ B: 0, r: 0, F: 0 });

  const createGraph = (label, color) => ({
    labels: [],
    datasets: [
      {
        label: label,
        data: [],
        borderColor: color,
        backgroundColor: color,
        tension: 0.4
      }
    ]
  });

  const [graphB, setGraphB] = useState(createGraph("B", "#ff4d4d"));
  const [graphR, setGraphR] = useState(createGraph("r", "#00ffcc"));
  const [graphF, setGraphF] = useState(createGraph("F", "#3399ff"));

  // 🔥 NEW: B vs r graph
  const [graphBr, setGraphBr] = useState({
    datasets: [
      {
        label: "B vs r",
        data: [],
        borderColor: "#ffaa00",
        backgroundColor: "#ffaa00",
        showLine: true,
        tension: 0.3
      }
    ]
  });

  // ===== OPTIONS =====

  const commonX = {
    ticks: { color: "white" },
    grid: { color: "#444" }
  };

  const commonY = {
    ticks: { color: "white" },
    grid: { color: "#444" }
  };

  const optionsB = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: "white" } } },
    scales: {
      x: commonX,
      y: { ...commonY, min: 0, max: 3000 }
    }
  };

  const optionsR = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: "white" } } },
    scales: {
      x: commonX,
      y: { ...commonY, min: 0, max: 40 }
    }
  };

  const optionsF = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: "white" } } },
    scales: {
      x: commonX,
      y: { ...commonY, min: 0, max: 20 }
    }
  };

  // 🔥 B vs r options (IMPORTANT)
  const optionsBr = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: "white" } } },
    scales: {
      x: {
        type: "linear",
        min: 0,
        max: 40,
        ticks: { color: "white" },
        grid: { color: "#444" },
        title: { display: true, text: "r", color: "white" }
      },
      y: {
        min: 0,
        max: 3000,
        ticks: { color: "white" },
        grid: { color: "#444" },
        title: { display: true, text: "B", color: "white" }
      }
    }
  };

  // ===== SOCKET =====

  useEffect(() => {
    socket.on("sensorData", (newData) => {
      setCurrentData(newData);

      const time = new Date().toLocaleTimeString();

      setGraphB((prev) => ({
        labels: [...prev.labels, time].slice(-10),
        datasets: [
          {
            ...prev.datasets[0],
            data: [...prev.datasets[0].data, newData.B].slice(-10)
          }
        ]
      }));

      setGraphR((prev) => ({
        labels: [...prev.labels, time].slice(-10),
        datasets: [
          {
            ...prev.datasets[0],
            data: [...prev.datasets[0].data, newData.r].slice(-10)
          }
        ]
      }));

      setGraphF((prev) => ({
        labels: [...prev.labels, time].slice(-10),
        datasets: [
          {
            ...prev.datasets[0],
            data: [...prev.datasets[0].data, newData.F].slice(-10)
          }
        ]
      }));

      // 🔥 ADD POINT TO B vs r GRAPH
      setGraphBr((prev) => ({
        datasets: [
          {
            ...prev.datasets[0],
            data: [
              ...prev.datasets[0].data,
              { x: newData.r, y: newData.B }
            ].slice(-50)
          }
        ]
      }));
    });

    return () => socket.off("sensorData");
  }, []);

  return (
    <div
      style={{
        backgroundColor: "#121212",
        minHeight: "100vh",
        color: "white",
        textAlign: "center",
        padding: "20px"
      }}
    >
      <h1>Magnetometer Dashboard</h1>

      {/* TOP VALUES */}
      <div style={{ display: "flex", justifyContent: "space-around" }}>
        <h2 style={{ color: "#ff4d4d" }}>B: {currentData.B}</h2>
        <h2 style={{ color: "#00ffcc" }}>r: {currentData.r}</h2>
        <h2 style={{ color: "#3399ff" }}>F: {currentData.F}</h2>
      </div>

      {/* TIME GRAPHS */}
      <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>
        <div style={{ width: "33%", height: "300px" }}>
          <Line data={graphB} options={optionsB} />
        </div>
        <div style={{ width: "33%", height: "300px" }}>
          <Line data={graphR} options={optionsR} />
        </div>
        <div style={{ width: "33%", height: "300px" }}>
          <Line data={graphF} options={optionsF} />
        </div>
      </div>

      {/* 🔥 NEW GRAPH */}
      <div style={{ marginTop: "40px", height: "400px" }}>
        <h2 style={{ color: "#ffaa00" }}>B vs r</h2>
        <Scatter data={graphBr} options={optionsBr} />
      </div>
    </div>
  );
}

export default App;