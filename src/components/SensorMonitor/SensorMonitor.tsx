import React, { createContext, useContext, useState, useMemo } from 'react';
import { MetricCard } from './MetricCard';

export interface SensorReading {
  id: string;
  machineName: string;
  vibrationRms: number; // mm/s
  temperatureC: number;
  status: 'normal' | 'warning' | 'critical';
}

interface SensorMonitorContextValue {
  readings: SensorReading[];
  selectedFilter: 'all' | 'critical';
  setSelectedFilter: (filter: 'all' | 'critical') => void;
  filteredReadings: SensorReading[];
}

const SensorMonitorContext = createContext<SensorMonitorContextValue | null>(null);

function useSensorMonitorContext() {
  const ctx = useContext(SensorMonitorContext);
  if (!ctx) {
    throw new Error('Subcomponentes de SensorMonitor devem ser usados dentro de <SensorMonitor>');
  }
  return ctx;
}

/**
 * Compound Component Pattern
 * Demonstra o padrão Compound Components para compor a interface do monitor.
 */
interface SensorMonitorRootProps {
  readings: SensorReading[];
  children: React.ReactNode;
}

const SensorMonitorRoot: React.FC<SensorMonitorRootProps> = ({ readings, children }) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'critical'>('all');

  const filteredReadings = useMemo(() => {
    if (selectedFilter === 'critical') {
      return readings.filter((r) => r.status === 'critical');
    }
    return readings;
  }, [readings, selectedFilter]);

  const contextValue = useMemo(
    () => ({
      readings,
      selectedFilter,
      setSelectedFilter,
      filteredReadings,
    }),
    [readings, selectedFilter, filteredReadings]
  );

  return (
    <SensorMonitorContext.Provider value={contextValue}>
      <section style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 20 }}>
        {children}
      </section>
    </SensorMonitorContext.Provider>
  );
};

const Header: React.FC<{ title: string }> = ({ title }) => {
  const { selectedFilter, setSelectedFilter, readings } = useSensorMonitorContext();
  const criticalCount = useMemo(
    () => readings.filter((r) => r.status === 'critical').length,
    [readings]
  );

  return (
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
      <h2 style={{ margin: 0, fontSize: 18 }}>{title}</h2>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => setSelectedFilter('all')}
          style={{ fontWeight: selectedFilter === 'all' ? 'bold' : 'normal' }}
        >
          Todos ({readings.length})
        </button>
        <button
          type="button"
          onClick={() => setSelectedFilter('critical')}
          style={{ fontWeight: selectedFilter === 'critical' ? 'bold' : 'normal', color: '#dc2626' }}
        >
          Críticos ({criticalCount})
        </button>
      </div>
    </header>
  );
};

const SummaryMetrics: React.FC = () => {
  const { readings } = useSensorMonitorContext();

  const stats = useMemo(() => {
    if (readings.length === 0) return { avgTemp: 0, maxVib: 0 };
    const totalTemp = readings.reduce((acc, r) => acc + r.temperatureC, 0);
    const maxVib = Math.max(...readings.map((r) => r.vibrationRms));
    return {
      avgTemp: (totalTemp / readings.length).toFixed(1),
      maxVib: maxVib.toFixed(2),
    };
  }, [readings]);

  return (
    <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
      <MetricCard
        label="Temperatura Média"
        value={stats.avgTemp}
        unit="°C"
        status={Number(stats.avgTemp) > 75 ? 'warning' : 'normal'}
      />
      <MetricCard
        label="Pico de Vibração"
        value={stats.maxVib}
        unit="mm/s"
        status={Number(stats.maxVib) > 7.1 ? 'critical' : 'normal'}
      />
    </div>
  );
};

export const SensorMonitor = Object.assign(SensorMonitorRoot, {
  Header,
  SummaryMetrics,
  useSensorMonitorContext,
});
