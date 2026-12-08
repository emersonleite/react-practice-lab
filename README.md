# Sensor Telemetry Dashboard

Aplicação de demonstração de conceitos de React e arquitetura frontend, contextualizada em um painel de monitoramento industrial com telemetria de sensores de vibração e temperatura.

## Rodar com Docker

É necessário ter Docker Desktop com o Docker Compose habilitado. Não é preciso instalar Node.js, npm ou Yarn no computador.

```bash
docker compose up --build
```

Depois, acesse [http://localhost:5173](http://localhost:5173). Os arquivos locais são montados no container e as alterações são refletidas com hot reload.

Para encerrar, pressione `Ctrl+C` e execute:

```bash
docker compose down
```

## O que este exemplo cobre:

1. **Design Patterns em React (`src/components/SensorMonitor/`)**:
   - **Compound Components**: `SensorMonitor`, `SensorMonitor.Header`, `SensorMonitor.Metrics`, `SensorMonitor.AlertList` compartilham estado implícito via Context API, permitindo composição flexível sem *prop drilling*.
   - **Presentational vs Container**: Separação clara entre a lógica de busca/estado e componentes visuais puros (`MetricCard.tsx`).
   - **Higher-Order Component (HOC)**: `src/hoc/withTelemetryGuard.tsx` encapsula verificação de permissão/conexão e tratamento de erro para módulos críticos.

2. **Cache e Estado Assíncrono de Alta Carga (`src/hooks/useTelemetryCache.ts`)**:
   - Implementação didática de um cache em memória com estratégia *Stale-While-Revalidate (SWR)*, deduplicação de requisições em voo (*in-flight deduplication*) e *polling* controlado para evitar sobrecarga de rede.

3. **Performance e Alto Volume de Dados (`src/components/SensorMonitor/VirtualizedSensorList.tsx` & `src/utils/telemetryWorker.ts`)**:
   - **Virtualização (Windowing)**: Renderiza apenas os itens visíveis na tela de uma lista de 10.000 sensores, mantendo 60 FPS e baixo consumo de memória.
   - **Web Worker / Processamento Assíncrono**: Cálculo de média móvel e detecção de anomalias fora da thread principal.
   - **Memoização Estratégica**: Uso correto de `React.memo`, `useMemo` e `useCallback` para evitar re-renderizações em cascata.

4. **Decisões de Arquitetura (`ARCHITECTURE_DECISIONS.md`)**:
   - Documento de *Architecture Decision Record (ADR)* explicando os trade-offs técnicos feitos neste projeto.
