"use client";

import { useMemo, useState } from "react";
import { Activity, BrainCircuit, Mail, RadioTower, RotateCcw, Target, Trophy } from "lucide-react";
import { AiTutorPlaceholder } from "@/components/AiTutorPlaceholder";
import { CodeTabs } from "@/components/CodeTabs";
import { MetricCard } from "@/components/MetricCard";
import { SimulationChart } from "@/components/SimulationChart";
import { SliderControl } from "@/components/SliderControl";
import { SystemDiagram } from "@/components/SystemDiagram";
import {
  controllerCatalog,
  defaultRealWorldPidParams,
  plantCatalog,
  runRealWorldPidSimulation,
  type ControllerType,
  type PlantType,
  type SimulationSample,
  type SimulationParams
} from "@/lib/simulations/realWorldPid";
import { computeResponseMetrics, diagnoseResponse } from "@/lib/metrics/responseMetrics";

type ToggleKey = "actuatorDelay" | "sensorNoise" | "filterLag" | "loadDisturbance";
type ControlTab = "scenario" | "plant" | "controller" | "gains" | "machine";
type ChartView = "response" | "actuator" | "effort" | "comparison";

const toggleDefaults: Record<ToggleKey, number> = {
  actuatorDelay: defaultRealWorldPidParams.actuatorDelay,
  sensorNoise: defaultRealWorldPidParams.sensorNoise,
  filterLag: defaultRealWorldPidParams.filterLag,
  loadDisturbance: defaultRealWorldPidParams.loadDisturbance
};

const plantGroups = ["Plant fundamentals", "Machine applications", "Advanced systems"];

const controllerGroups = [
  "Level 1: Practical PID",
  "Level 2: Real machine control",
  "Level 3: Modern control",
  "Level 4: Field/autonomy control",
  "Level 5: AI control"
];

const controlTabs: Array<{ id: ControlTab; label: string }> = [
  { id: "scenario", label: "Scenario" },
  { id: "plant", label: "Plant" },
  { id: "controller", label: "Controller" },
  { id: "gains", label: "Gains" },
  { id: "machine", label: "Effects" }
];

const chartTabs: Array<{ id: ChartView; label: string }> = [
  { id: "response", label: "Response" },
  { id: "actuator", label: "Command vs feedback" },
  { id: "effort", label: "Effort" },
  { id: "comparison", label: "Compare" }
];

const scenarioPresets: Array<{
  id: string;
  name: string;
  description: string;
  params: Partial<SimulationParams>;
}> = [
  {
    id: "cleanBench",
    name: "Clean bench test",
    description: "Low noise and low delay. Use this to find a baseline tune before adding field effects.",
    params: { actuatorDelay: 0.04, sensorNoise: 0.01, filterLag: 0.02, loadDisturbance: 0.2, deadband: 0, hysteresis: 0, saturation: 10 }
  },
  {
    id: "delayedActuator",
    name: "Delayed actuator",
    description: "Command looks reasonable, but actuator feedback arrives late. Good for learning why gain alone fails.",
    params: { actuatorDelay: 0.34, sensorNoise: 0.05, filterLag: 0.05, loadDisturbance: 1.1, deadband: 0, hysteresis: 0, saturation: 8 }
  },
  {
    id: "noisySensor",
    name: "Noisy speed sensor",
    description: "Derivative action and filter lag fight each other. Compare raw PID to Kalman-estimated PID.",
    params: { sensorNoise: 0.28, filterLag: 0.16, actuatorDelay: 0.12, loadDisturbance: 0.9, deadband: 0, hysteresis: 0, saturation: 8 }
  },
  {
    id: "hydraulicStick",
    name: "Hydraulic stick-slip",
    description: "Deadband and hysteresis make small commands disappear. Watch command dithering and delayed reversals.",
    params: { plantType: "hydraulicActuator", actuatorDelay: 0.22, deadband: 0.42, hysteresis: 0.32, saturation: 6, loadDisturbance: 1.5 }
  },
  {
    id: "vehicleHill",
    name: "Vehicle hill load",
    description: "A heavy plant hits a grade disturbance. Compare PID-only against PID + feedforward.",
    params: { plantType: "vehicleSpeed", actuatorDelay: 0.18, inertia: 2.8, loadDisturbance: 2.2, saturation: 7, feedforwardGain: 1.05 }
  },
  {
    id: "canLatency",
    name: "CAN latency log",
    description: "Network delay and quantized feedback create command-vs-feedback mismatch.",
    params: { plantType: "canNetworked", actuatorDelay: 0.3, sensorNoise: 0.06, filterLag: 0.12, loadDisturbance: 1.1, saturation: 8 }
  }
];

export function MasterLab({ scenario }: { scenario?: string }) {
  const initial = scenarioPresets.find(item => item.id === scenario) ?? scenarioPresets[1]
  const defaults = { ...defaultRealWorldPidParams, ...initial.params }
  const [params, setParams] = useState<SimulationParams>(defaults);
  const [controlTab, setControlTab] = useState<ControlTab>("scenario");
  const [chartView, setChartView] = useState<ChartView>("response");
  const [scenarioId, setScenarioId] = useState(initial.id);

  const samples = useMemo(() => runRealWorldPidSimulation(params), [params]);
  const metrics = useMemo(() => computeResponseMetrics(samples), [samples]);
  const diagnosis = useMemo(() => diagnoseResponse(metrics, samples), [metrics, samples]);
  const selectedController = controllerCatalog.find((controller) => controller.id === params.controllerType) ?? controllerCatalog[0];
  const selectedPlant = plantCatalog.find((plant) => plant.id === params.plantType) ?? plantCatalog[0];
  const guidance = useMemo(() => getTuningGuidance(metrics, params), [metrics, params]);
  const latestSample = samples[samples.length - 1];
  const comparison = useMemo(
    () =>
      controllerCatalog.map((controller) => {
        const controllerSamples = runRealWorldPidSimulation({ ...params, controllerType: controller.id });
        return {
          controller,
          metrics: computeResponseMetrics(controllerSamples),
          finalMode: controllerSamples[controllerSamples.length - 1]?.mode ?? "auto"
        };
      }),
    [params]
  );

  const updateParam = (key: keyof SimulationParams, value: number) => {
    setParams((current) => ({ ...current, [key]: value }));
  };

  const selectController = (controllerType: ControllerType) => {
    setParams((current) => ({ ...current, controllerType }));
  };

  const selectPlant = (plantType: PlantType) => {
    const plant = plantCatalog.find((item) => item.id === plantType);
    setParams((current) => ({
      ...current,
      ...plant?.defaults,
      plantType
    }));
  };

  const setNumericParam = (key: keyof SimulationParams, delta: number, min: number, max: number) => {
    setParams((current) => {
      const currentValue = Number(current[key]);
      return {
        ...current,
        [key]: Math.max(min, Math.min(max, currentValue + delta))
      };
    });
  };

  const applyScenario = (id: string) => {
    const scenario = scenarioPresets.find((item) => item.id === id);
    if (!scenario) return;

    setScenarioId(id);
    setParams(() => ({
      ...defaultRealWorldPidParams,
      ...scenario.params
    }));
  };

  const toggleParam = (key: ToggleKey) => {
    setParams((current) => ({
      ...current,
      [key]: current[key] === 0 ? toggleDefaults[key] : 0
    }));
  };

  return (
    <div className="bg-panel">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1800px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-signal">Interactive lab bench</p>
              <h1 className="mt-2 max-w-5xl text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Why PID Works in Simulation but Fails on Real Machines
              </h1>
              <p className="mt-2 max-w-5xl text-sm leading-6 text-steel">
                Keep the plant fixed, swap controller strategies, and watch delay, saturation, noise, filtering, and load disturbance change the result.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setParams({ ...defaultRealWorldPidParams, ...scenarioPresets.find(s => s.id === scenarioId)?.params })}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset lab
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1800px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[430px_minmax(0,1fr)] lg:px-8 2xl:grid-cols-[470px_minmax(0,1fr)]">
        <aside className="rounded-lg border border-slate-200 bg-white shadow-card lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-hidden">
          <div className="border-b border-slate-200 p-3">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-signal" aria-hidden="true" />
              <h2 className="font-semibold text-ink">Control bench</h2>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1 rounded-md border border-slate-200 bg-slate-50 p-1">
              {controlTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setControlTab(tab.id)}
                  className={`rounded px-2 py-2 text-xs font-semibold ${controlTab === tab.id ? "bg-white text-ink shadow-sm" : "text-steel"}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[calc(100vh-11rem)] overflow-y-auto p-3">
            {controlTab === "scenario" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-200 bg-panel p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-steel">Field scenario</p>
                  <p className="mt-1 text-sm leading-5 text-ink">
                    Pick a failure mode, then tune against the same evidence a field engineer would inspect: response, command-vs-feedback, effort, saturation, and validation checks.
                  </p>
                </div>
                <div className="grid gap-2">
                  {scenarioPresets.map((scenario) => (
                    <button
                      key={scenario.id}
                      type="button"
                      onClick={() => applyScenario(scenario.id)}
                      className={`rounded-md border p-3 text-left transition ${scenarioId === scenario.id ? "border-signal bg-signal/10" : "border-slate-200 bg-slate-50 hover:bg-white"}`}
                    >
                      <span className="block text-sm font-semibold text-ink">{scenario.name}</span>
                      <span className="mt-1 block text-xs leading-5 text-steel">{scenario.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {controlTab === "plant" && (
              <div className="space-y-4">
                <div className="rounded-lg border border-signal/30 bg-signal/5 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-signal">Selected plant</p>
                  <h3 className="mt-1 text-sm font-semibold text-ink">{selectedPlant.name}</h3>
                  <p className="mt-2 text-sm leading-5 text-steel">{selectedPlant.summary}</p>
                  <p className="mt-2 text-xs leading-5 text-steel">
                    <span className="font-semibold text-ink">Watch:</span> {selectedPlant.fieldSignals}
                  </p>
                </div>
                {plantGroups.map((group) => {
                  const plants = plantCatalog.filter((plant) => plant.category === group);
                  return (
                    <div key={group}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{group}</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {plants.map((plant) => (
                          <button
                            key={plant.id}
                            type="button"
                            onClick={() => selectPlant(plant.id)}
                            className={`min-h-16 rounded-md border p-2 text-left transition ${params.plantType === plant.id ? "border-signal bg-signal/10" : "border-slate-200 bg-slate-50 hover:bg-white"}`}
                          >
                            <span className="block text-sm font-semibold text-ink">{plant.name}</span>
                            <span className="mt-1 block text-xs leading-4 text-steel">{plant.summary}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {controlTab === "controller" && (
              <div className="space-y-4">
                {controllerGroups.map((group) => {
                  const controllers = controllerCatalog.filter((controller) => controller.path === group);
                  if (controllers.length === 0) return null;

                  return (
                    <div key={group}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{group}</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {controllers.map((controller) => (
                          <button
                            key={controller.id}
                            type="button"
                            onClick={() => selectController(controller.id)}
                            className={`min-h-16 rounded-md border p-2 text-left transition ${params.controllerType === controller.id ? "border-signal bg-signal/10" : "border-slate-200 bg-slate-50 hover:bg-white"}`}
                          >
                            <span className="block text-sm font-semibold text-ink">{controller.name}</span>
                            <span className="mt-1 block text-xs leading-4 text-steel">{controller.level}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {controlTab === "gains" && (
              <div className="space-y-2">
                <SliderControl compact label="Kp" value={params.kp} min={0} max={8} step={0.1} onChange={(value) => updateParam("kp", value)} />
                <SliderControl compact label="Ki" value={params.ki} min={0} max={5} step={0.1} onChange={(value) => updateParam("ki", value)} />
                <SliderControl compact label="Kd" value={params.kd} min={0} max={1.2} step={0.01} onChange={(value) => updateParam("kd", value)} />
                <SliderControl compact label="Feedforward gain" value={params.feedforwardGain} min={0} max={1.5} step={0.05} onChange={(value) => updateParam("feedforwardGain", value)} />
                <SliderControl compact label="Schedule strength" value={params.scheduleStrength} min={0} max={1.2} step={0.05} onChange={(value) => updateParam("scheduleStrength", value)} />
                <SliderControl compact label="Estimator trust" value={params.estimatorTrust} min={0.05} max={0.95} step={0.05} onChange={(value) => updateParam("estimatorTrust", value)} />
              </div>
            )}

            {controlTab === "machine" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["actuatorDelay", "Delay"],
                    ["sensorNoise", "Noise"],
                    ["filterLag", "Filter lag"],
                    ["loadDisturbance", "Load step"]
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleParam(key)}
                      className={`rounded-md border px-3 py-2 text-sm font-semibold ${params[key] > 0 ? "border-signal bg-signal/10 text-signal" : "border-slate-200 bg-slate-50 text-steel"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <SliderControl compact label="Actuator delay" value={params.actuatorDelay} min={0} max={0.5} step={0.01} unit="s" onChange={(value) => updateParam("actuatorDelay", value)} />
                <SliderControl compact label="Actuator saturation" value={params.saturation} min={2} max={15} step={0.5} onChange={(value) => updateParam("saturation", value)} />
                <SliderControl compact label="Sensor noise" value={params.sensorNoise} min={0} max={0.4} step={0.01} onChange={(value) => updateParam("sensorNoise", value)} />
                <SliderControl compact label="Filtering lag" value={params.filterLag} min={0} max={0.35} step={0.01} unit="s" onChange={(value) => updateParam("filterLag", value)} />
                <SliderControl compact label="Load disturbance" value={params.loadDisturbance} min={0} max={3} step={0.1} onChange={(value) => updateParam("loadDisturbance", value)} />
                <SliderControl compact label="Deadband" value={params.deadband} min={0} max={1} step={0.05} onChange={(value) => updateParam("deadband", value)} />
                <SliderControl compact label="Hysteresis" value={params.hysteresis} min={0} max={1} step={0.05} onChange={(value) => updateParam("hysteresis", value)} />
                <SliderControl compact label="Inertia" value={params.inertia} min={0.5} max={4} step={0.1} onChange={(value) => updateParam("inertia", value)} />
              </div>
            )}
          </div>
        </aside>

        <div className="space-y-3">
          <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
            <div className="grid gap-3 xl:grid-cols-[1fr_auto] xl:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-signal">{selectedPlant.category} / {selectedController.path}</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">{selectedPlant.name} with {selectedController.name}</h2>
                <p className="mt-1 text-sm leading-6 text-steel">{selectedPlant.tuningLesson} {selectedController.lesson}</p>
              </div>
              <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${metrics.challengePassed ? "bg-emerald-100 text-emerald-700" : "bg-copper/10 text-copper"}`}>
                <Trophy className="h-4 w-4" aria-hidden="true" />
                {metrics.challengePassed ? "Challenge passed" : "Still tuning"}
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
            <div className="grid gap-3 xl:grid-cols-[1fr_1fr_1fr_auto]">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-steel">Scenario</span>
                <select
                  value={scenarioId}
                  onChange={(event) => applyScenario(event.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-signal"
                >
                  {scenarioPresets.map((scenario) => (
                    <option key={scenario.id} value={scenario.id}>{scenario.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-steel">Plant</span>
                <select
                  value={params.plantType}
                  onChange={(event) => selectPlant(event.target.value as PlantType)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-signal"
                >
                  {plantCatalog.map((plant) => (
                    <option key={plant.id} value={plant.id}>{plant.name}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-steel">Controller</span>
                <select
                  value={params.controllerType}
                  onChange={(event) => selectController(event.target.value as ControllerType)}
                  className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-ink outline-none focus:border-signal"
                >
                  {controllerCatalog.map((controller) => (
                    <option key={controller.id} value={controller.id}>{controller.name}</option>
                  ))}
                </select>
              </label>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-steel">Quick tune</span>
                <div className="mt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNumericParam("kp", 0.2, 0, 8)}
                    className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-ink hover:bg-slate-50"
                  >
                    Kp+
                  </button>
                  <button
                    type="button"
                    onClick={() => setNumericParam("ki", 0.1, 0, 5)}
                    className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-ink hover:bg-slate-50"
                  >
                    Ki+
                  </button>
                  <button
                    type="button"
                    onClick={() => setNumericParam("kd", 0.02, 0, 1.2)}
                    className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold text-ink hover:bg-slate-50"
                  >
                    Kd+
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-3 xl:grid-cols-[1.05fr_0.95fr]">
            <ValidationPanel metrics={metrics} params={params} guidance={guidance} />
            <FieldChecklist samples={samples} params={params} />
          </section>

          <TelemetryStrip
            mode={latestSample?.mode ?? "auto"}
            actual={latestSample?.actual ?? 0}
            actuator={latestSample?.actuator ?? 0}
            command={latestSample?.command ?? 0}
            target={params.target}
            plant={selectedPlant.name}
            controller={selectedController.name}
          />

          <div className="grid gap-3 md:grid-cols-4">
            <MetricCard label="Overshoot" value={`${metrics.overshoot}%`} helper="Peak over target" good={metrics.overshoot < 10} />
            <MetricCard label="Settling" value={metrics.settlingTime === null ? "No settle" : `${metrics.settlingTime.toFixed(2)}s`} helper="+/-10% band" good={metrics.settlingTime !== null && metrics.settlingTime <= 2} />
            <MetricCard label="SS error" value={metrics.steadyStateError.toFixed(2)} helper="Final error" good={metrics.steadyStateError < 0.5} />
            <MetricCard label="Saturation" value={`${metrics.saturationPercentage}%`} helper="Pinned samples" good={metrics.saturationPercentage < 15} />
          </div>

          <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-signal" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold text-ink">Engineering challenge</h2>
                  <p className="text-xs text-steel">Less than 10% overshoot and settled within 2 seconds.</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 rounded-md border border-slate-200 bg-slate-50 p-1">
                {chartTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setChartView(tab.id)}
                    className={`rounded px-3 py-1.5 text-xs font-semibold ${chartView === tab.id ? "bg-white text-ink shadow-sm" : "text-steel"}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid gap-3 2xl:grid-cols-[minmax(0,1.35fr)_minmax(520px,0.65fr)]">
              <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-4">
                {chartView !== "comparison" ? (
                  <SimulationChart data={samples} type={chartView} variant="embedded" heightClassName="h-[370px]" />
                ) : (
                  <ComparisonTable activeController={params.controllerType} comparison={comparison} />
                )}
              </div>
              <SystemDiagram
                controllerName={selectedController.name}
                plantName={selectedPlant.name}
                hasDelay={params.actuatorDelay > 0.05 || params.plantType === "timeDelay" || params.plantType === "canNetworked"}
                hasNoise={params.sensorNoise > 0.02}
                hasDeadband={params.deadband > 0.02 || params.hysteresis > 0.02}
                hasLoad={params.loadDisturbance > 0.05}
              />
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
            <div className="grid gap-3 xl:grid-cols-[1.2fr_1fr]">
              <div>
                <h2 className="text-sm font-semibold text-ink">Practical diagnosis</h2>
                <div className="mt-2 grid gap-2 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                  {diagnosis.slice(0, 2).map((note) => (
                    <p key={note} className="rounded-md bg-panel p-3 text-sm leading-6 text-steel">{note}</p>
                  ))}
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <InfoBlock label="Plant behavior" text={selectedPlant.summary} />
                <InfoBlock label="Field signals" text={selectedPlant.fieldSignals} />
                <InfoBlock label="Watch out" text={selectedController.caveat} />
              </div>
            </div>
          </section>

          <section className="grid gap-3 xl:grid-cols-[1fr_360px] 2xl:grid-cols-[1fr_420px]">
            <CodeTabs />
            <div className="space-y-4">
              <AiTutorPlaceholder />
              <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-signal" aria-hidden="true" />
                  <h3 className="font-semibold text-ink">Email capture placeholder</h3>
                </div>
                <div className="mt-4 flex gap-2">
                  <input
                    type="email"
                    placeholder="engineer@example.com"
                    className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-signal"
                  />
                  <button type="button" className="rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white">
                    Join
                  </button>
                </div>
              </section>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-md bg-panel p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-steel">{label}</p>
      <p className="mt-1 text-sm leading-5 text-ink">{text}</p>
    </div>
  );
}

function ValidationPanel({
  metrics,
  params,
  guidance
}: {
  metrics: ReturnType<typeof computeResponseMetrics>;
  params: SimulationParams;
  guidance: string[];
}) {
  const checks = [
    { label: "Overshoot < 10%", pass: metrics.overshoot < 10, value: `${metrics.overshoot}%` },
    { label: "Settles within 2s", pass: metrics.settlingTime !== null && metrics.settlingTime <= 2, value: metrics.settlingTime === null ? "No settle" : `${metrics.settlingTime.toFixed(2)}s` },
    { label: "Steady-state error < 0.5", pass: metrics.steadyStateError < 0.5, value: metrics.steadyStateError.toFixed(2) },
    { label: "Saturation < 15%", pass: metrics.saturationPercentage < 15, value: `${metrics.saturationPercentage}%` },
    { label: "Real effects enabled", pass: params.actuatorDelay > 0 || params.sensorNoise > 0 || params.loadDisturbance > 0 || params.deadband > 0, value: "field case" }
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-signal">Validation report</p>
          <h2 className="mt-1 text-sm font-semibold text-ink">Pass/fail evidence</h2>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${checks.every((check) => check.pass) ? "bg-emerald-100 text-emerald-700" : "bg-copper/10 text-copper"}`}>
          {checks.every((check) => check.pass) ? "Candidate tune" : "Needs work"}
        </span>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 2xl:grid-cols-5">
        {checks.map((check) => (
          <div key={check.label} className="rounded-md border border-slate-200 bg-panel p-2">
            <p className="text-xs font-semibold text-steel">{check.label}</p>
            <p className={`mt-1 text-sm font-semibold tabular-nums ${check.pass ? "text-emerald-700" : "text-copper"}`}>{check.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-md bg-ink p-3 text-sm leading-6 text-slate-100">
        {guidance[0]}
      </div>
    </section>
  );
}

function FieldChecklist({ samples, params }: { samples: SimulationSample[]; params: SimulationParams }) {
  const maxCommandGap = Math.max(...samples.map((sample) => Math.abs(sample.command - sample.actuator)));
  const peakEffort = Math.max(...samples.map((sample) => Math.abs(sample.controlEffort)));
  const hasModeSwitch = samples.some((sample) => sample.mode !== "auto");
  const checks = [
    { label: "Command-feedback gap", value: maxCommandGap.toFixed(2), flag: maxCommandGap > 1.2 },
    { label: "Peak raw effort", value: peakEffort.toFixed(1), flag: peakEffort > params.saturation * 1.4 },
    { label: "Mode transition", value: hasModeSwitch ? "yes" : "no", flag: hasModeSwitch },
    { label: "Disturbance step", value: params.loadDisturbance > 0 ? "enabled" : "off", flag: params.loadDisturbance > 0 }
  ];

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-card">
      <p className="text-xs font-semibold uppercase tracking-wide text-signal">Field-test checklist</p>
      <h2 className="mt-1 text-sm font-semibold text-ink">Log signals to inspect</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {checks.map((check) => (
          <div key={check.label} className="flex items-center justify-between rounded-md border border-slate-200 bg-panel p-2">
            <span className="text-xs font-semibold text-steel">{check.label}</span>
            <span className={`text-sm font-semibold tabular-nums ${check.flag ? "text-signal" : "text-ink"}`}>{check.value}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm leading-6 text-steel">
        A field tune is not validated by the response plot alone. Check whether command, actuator feedback, effort, mode, and disturbance timing tell the same story.
      </p>
    </section>
  );
}

function getTuningGuidance(metrics: ReturnType<typeof computeResponseMetrics>, params: SimulationParams) {
  const guidance: string[] = [];

  if (metrics.saturationPercentage > 20) {
    guidance.push("Saturation is dominating the run. Reduce Kp/Ki, add feedforward for predictable load, or switch to MPC/constrained thinking instead of asking for impossible actuator effort.");
  }

  if (metrics.overshoot > 10 && params.actuatorDelay > 0.2) {
    guidance.push("Overshoot is likely delay-driven. Back off Kp/Ki, reduce filter lag if possible, and use derivative or state feedback carefully because late correction is the core problem.");
  }

  if (params.sensorNoise > 0.18 && params.kd > 0.2) {
    guidance.push("Derivative action is exposed to noisy feedback. Try Kalman filter + PID, reduce Kd, or increase estimator trust before judging the controller.");
  }

  if (params.deadband > 0.2 || params.hysteresis > 0.2) {
    guidance.push("Deadband/hysteresis means small commands are not real motion. Tune around actuator feedback, consider dither or supervisory logic, and validate reversal behavior.");
  }

  if (metrics.steadyStateError > 0.5 && params.ki < 0.8) {
    guidance.push("Steady-state error remains. Increase Ki cautiously or compare PID + feedforward if the load is predictable.");
  }

  if (guidance.length === 0) {
    guidance.push("This is a plausible field candidate. Now stress it: add delay, noise, load, or deadband and confirm the validation checks still hold.");
  }

  return guidance;
}

function TelemetryStrip({
  mode,
  actual,
  actuator,
  command,
  target,
  plant,
  controller
}: {
  mode: string;
  actual: number;
  actuator: number;
  command: number;
  target: number;
  plant: string;
  controller: string;
}) {
  const trackingError = target - actual;

  return (
    <section className="rounded-lg border border-slate-800 bg-ink p-3 text-white shadow-card">
      <div className="grid gap-3 md:grid-cols-[1.3fr_repeat(4,1fr)] 2xl:grid-cols-[1.5fr_repeat(5,1fr)]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white/10">
            <RadioTower className="h-5 w-5 text-signal" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{plant}</p>
            <p className="truncate text-xs text-slate-300">{controller} / validation run</p>
          </div>
        </div>
        <TelemetryItem label="Mode" value={mode} />
        <TelemetryItem label="Actual" value={actual.toFixed(2)} />
        <TelemetryItem label="Error" value={trackingError.toFixed(2)} />
        <TelemetryItem label="Command" value={command.toFixed(2)} />
        <TelemetryItem label="Actuator" value={actuator.toFixed(2)} className="hidden 2xl:block" />
      </div>
    </section>
  );
}

function TelemetryItem({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className={`rounded-md border border-white/10 bg-white/5 px-3 py-2 ${className}`}>
      <div className="flex items-center gap-2">
        <Activity className="h-3.5 w-3.5 text-copper" aria-hidden="true" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">{label}</p>
      </div>
      <p className="mt-1 truncate text-lg font-semibold tabular-nums text-white">{value}</p>
    </div>
  );
}

function ComparisonTable({
  activeController,
  comparison
}: {
  activeController: ControllerType;
  comparison: Array<{
    controller: (typeof controllerCatalog)[number];
    metrics: ReturnType<typeof computeResponseMetrics>;
    finalMode: string;
  }>;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-steel">
            <th className="px-3 py-3 font-semibold">Controller</th>
            <th className="px-3 py-3 font-semibold">Path</th>
            <th className="px-3 py-3 font-semibold">Overshoot</th>
            <th className="px-3 py-3 font-semibold">Settling</th>
            <th className="px-3 py-3 font-semibold">SS error</th>
            <th className="px-3 py-3 font-semibold">Saturation</th>
            <th className="px-3 py-3 font-semibold">Mode</th>
          </tr>
        </thead>
        <tbody>
          {comparison.map((row) => (
            <tr
              key={row.controller.id}
              className={`border-b border-slate-100 ${row.controller.id === activeController ? "bg-signal/5" : "bg-white"}`}
            >
              <td className="px-3 py-3 font-semibold text-ink">{row.controller.name}</td>
              <td className="px-3 py-3 text-steel">{row.controller.path.replace("Level ", "L")}</td>
              <td className="px-3 py-3 tabular-nums text-ink">{row.metrics.overshoot}%</td>
              <td className="px-3 py-3 tabular-nums text-ink">{row.metrics.settlingTime === null ? "No settle" : `${row.metrics.settlingTime.toFixed(2)}s`}</td>
              <td className="px-3 py-3 tabular-nums text-ink">{row.metrics.steadyStateError.toFixed(2)}</td>
              <td className="px-3 py-3 tabular-nums text-ink">{row.metrics.saturationPercentage}%</td>
              <td className="px-3 py-3 text-steel">{row.finalMode}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
