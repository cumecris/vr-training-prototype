import { useState, useEffect } from "react";

type Screen = "inicio" | "config" | "simulacion" | "resultado";

type Decision = {
  label: string;
  correct: boolean;
};

type Stage = {
  title: string;
  description: string;
  decisions: Decision[];
  idealAction: string;
};

type Scenario = {
  name: string;
  stages: Stage[];
};

const scenarios: Scenario[] = [
  {
    name: "Fuego en cabina",
    stages: [
      {
        title: "Detección",
        description: "Se observa humo en el compartimiento superior",
        idealAction: "Confirmar presencia de fuego",
        decisions: [
          { label: "Ignorar", correct: false },
          { label: "Confirmar presencia de fuego", correct: true },
          { label: "Sentarse", correct: false },
        ],
      },
      {
        title: "Comunicación",
        description: "Se confirma fuego en cabina",
        idealAction: "Avisar al piloto",
        decisions: [
          { label: "Avisar al piloto", correct: true },
          { label: "No hacer nada", correct: false },
          { label: "Hablar con pasajeros", correct: false },
        ],
      },
      {
        title: "Acción",
        description: "El fuego comienza a expandirse",
        idealAction: "Usar extintor",
        decisions: [
          { label: "Usar extintor", correct: true },
          { label: "Abrir compartimiento", correct: false },
          { label: "Ignorar", correct: false },
        ],
      },
      {
        title: "Verificación",
        description: "El fuego parece controlado",
        idealAction: "Monitorear área",
        decisions: [
          { label: "Monitorear área", correct: true },
          { label: "Sentarse", correct: false },
          { label: "Salir corriendo", correct: false },
        ],
      },
    ],
  },
  {
    name: "Turbulencia severa",
    stages: [
      {
        title: "Alerta",
        description: "Se detecta turbulencia fuerte",
        idealAction: "Asegurar pasajeros",
        decisions: [
          { label: "Ignorar", correct: false },
          { label: "Asegurar pasajeros", correct: true },
          { label: "Seguir servicio", correct: false },
        ],
      },
      {
        title: "Preparación",
        description: "La turbulencia aumenta",
        idealAction: "Guardar objetos sueltos",
        decisions: [
          { label: "Guardar objetos", correct: true },
          { label: "No hacer nada", correct: false },
          { label: "Caminar por cabina", correct: false },
        ],
      },
      {
        title: "Acción",
        description: "Movimiento extremo",
        idealAction: "Tomar asiento",
        decisions: [
          { label: "Tomar asiento", correct: true },
          { label: "Seguir caminando", correct: false },
          { label: "Hablar con pasajeros", correct: false },
        ],
      },
    ],
  },
];

export default function App() {
  const [screen, setScreen] = useState<Screen>("inicio");
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [difficulty, setDifficulty] = useState(1);
  const [risk, setRisk] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [time, setTime] = useState(0);

  // ⏱ Timer controlado correctamente
  useEffect(() => {
    if (!startedAt || screen !== "simulacion") return;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setTime(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [startedAt, screen]);

  const startSimulation = () => {
    setScore(0);
    setRisk(0);
    setDifficulty(1);
    setStageIndex(0);
    setLog([]);
    setTime(0);
    setStartedAt(Date.now());
    setScreen("simulacion");
  };

  const handleDecision = (decision: Decision) => {
    if (!selectedScenario) return;

    const currentStage = selectedScenario.stages[stageIndex];
    const newLog = [...log];

    if (decision.correct) {
      setScore((prev) => prev + 10);
      setFeedback("✔ Acción correcta");
      setDifficulty((d) => Math.min(d + 1, 3));
      newLog.push(`✔ ${decision.label}`);
    } else {
      setScore((prev) => prev - 5);
      setFeedback("✘ Acción incorrecta");
      setDifficulty((d) => Math.max(d - 1, 1));
      setRisk((r) => r + 10);
      newLog.push(
        `✘ ${decision.label} (Ideal: ${currentStage.idealAction})`
      );
    }

    // Penalización por tiempo (presión)
    if (time > 5) {
      setRisk((r) => r + 5);
      newLog.push("⚠ Respuesta tardía");
    }

    // Mayor dificultad aumenta riesgo
    if (difficulty === 3) {
      setRisk((r) => r + 5);
    }

    setLog(newLog);

    if (stageIndex < selectedScenario.stages.length - 1) {
      setTimeout(() => {
        setStageIndex(stageIndex + 1);
        setFeedback("");
      }, 800);
    } else {
      setTimeout(() => {
        setScreen("resultado");
      }, 1000);
    }
  };

  return (
    <div style={{ fontFamily: "Arial", padding: 20, maxWidth: 600 }}>
      {screen === "inicio" && (
        <div>
          <h1>Simulador de Entrenamiento VR</h1>
          <p>Prototipo académico</p>
          <button onClick={() => setScreen("config")}>
            Iniciar
          </button>
        </div>
      )}

      {screen === "config" && (
        <div>
          <h2>Seleccionar escenario</h2>
          {scenarios.map((s, i) => (
            <button
              key={i}
              onClick={() => setSelectedScenario(s)}
              style={{ display: "block", margin: "10px 0" }}
            >
              {s.name}
            </button>
          ))}

          {selectedScenario && (
            <>
              <p>Seleccionado: {selectedScenario.name}</p>
              <button onClick={startSimulation}>
                Comenzar simulación
              </button>
            </>
          )}
        </div>
      )}

      {screen === "simulacion" && selectedScenario && (
        <div>
          <h2>{selectedScenario.name}</h2>
          <h3>{selectedScenario.stages[stageIndex].title}</h3>
          <p>{selectedScenario.stages[stageIndex].description}</p>

          <div>
            {selectedScenario.stages[stageIndex].decisions.map((d, i) => (
              <button
                key={i}
                onClick={() => handleDecision(d)}
                style={{ display: "block", margin: "10px 0" }}
              >
                {d.label}
              </button>
            ))}
          </div>

          <hr />

          <p>{feedback}</p>
          <p>Puntaje: {score}</p>
          <p>Dificultad: {difficulty}</p>
          <p>Riesgo: {risk}</p>
          <p>Tiempo: {time}s</p>
        </div>
      )}

      {screen === "resultado" && (
        <div>
          <h2>Resultados finales</h2>

          <p><strong>Puntaje:</strong> {score}</p>
          <p><strong>Dificultad alcanzada:</strong> {difficulty}</p>
          <p><strong>Riesgo acumulado:</strong> {risk}</p>
          <p><strong>Tiempo total:</strong> {time}s</p>

          <h3>Evaluación:</h3>
          <ul>
            {log.map((entry, i) => (
              <li key={i}>{entry}</li>
            ))}
          </ul>

          <button onClick={() => setScreen("inicio")}>
            Reiniciar simulación
          </button>
        </div>
      )}
    </div>
  );
}