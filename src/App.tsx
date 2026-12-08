import React from 'react';
import { SensorMonitor, SensorReading } from './components/SensorMonitor/SensorMonitor';
import { VirtualizedSensorList } from './components/SensorMonitor/VirtualizedSensorList';
import { useTelemetryCache } from './hooks/useTelemetryCache';
import { withTelemetryGuard } from './hoc/withTelemetryGuard';

// Simula endpoint de alta carga retornando 10.000 sensores
async function fetchIndustrialTelemetry(): Promise<SensorReading[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return Array.from({ length: 10000 }, (_, i) => {
    const vibrationRms = Number((Math.random() * 9).toFixed(2));
    const temperatureC = Number((45 + Math.random() * 45).toFixed(1));
    const status = vibrationRms > 7.1 ? 'critical' : vibrationRms > 4.5 ? 'warning' : 'normal';

    return {
      id: `TRAC-${String(i + 1).padStart(5, '0')}`,
      machineName: `Motor Compressor #${i + 1}`,
      vibrationRms,
      temperatureC,
      status,
    };
  });
}

const TelemetryDashboardContent: React.FC = () => {
  const { data, isValidating, error, mutate } = useTelemetryCache(
    'facility-sp-01-telemetry',
    fetchIndustrialTelemetry,
    { staleTimeMs: 5000, pollingIntervalMs: 15000 }
  );

  if (error) {
    return <div>Erro ao carregar telemetria: {error.message}</div>;
  }

  if (!data) {
    return <div>Carregando 10.000 sensores industriais...</div>;
  }

  return (
    <SensorMonitor readings={data}>
      <SensorMonitor.Header title="Monitoramento Preditivo - Linha de Produção A" />
      <div style={{ marginBottom: 12, fontSize: 13, color: '#475569' }}>
        Status do Cache: {isValidating ? 'Revalidando em segundo plano...' : 'Sincronizado'}{' '}
        <button type="button" onClick={mutate} style={{ marginLeft: 8 }}>
          Forçar Atualização
        </button>
      </div>
      <SensorMonitor.SummaryMetrics />
      <SensorListWrapper />
    </SensorMonitor>
  );
};

const SensorListWrapper: React.FC = () => {
  const { filteredReadings } = SensorMonitor.useSensorMonitorContext();
  return <VirtualizedSensorList items={filteredReadings} />;
};

// Envolvendo o módulo crítico com o HOC de proteção de conexão
const GuardedDashboard = withTelemetryGuard(TelemetryDashboardContent, 'Painel Preditivo');

export function App() {
  return (
    <main style={{ maxWidth: 960, margin: '32px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Sensor Telemetry Dashboard</h1>
      <GuardedDashboard isConnected={true} facilityId="PLANTA-SP-01" />
    </main>
  );
}
