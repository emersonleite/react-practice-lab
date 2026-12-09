# Sensor Telemetry Dashboard

Aplicação de demonstração de conceitos de React e arquitetura frontend, contextualizada em um painel de monitoramento industrial com telemetria de sensores de vibração e temperatura.

[Tutorial de React para quem conhece Vue 3](./tutorial-react-vue3.html): guia do código, analogias entre JSX/hooks e Vue, e próximos tópicos para estudar.

## Rodar com Docker

É necessário ter Docker Desktop com o Docker Compose habilitado. Não é preciso instalar Node.js, npm ou Yarn no computador.

```bash
docker compose up
```

Depois, acesse [http://localhost:5173](http://localhost:5173). Os arquivos locais são montados no container e as alterações são refletidas com hot reload.

Use `docker compose up --build` quando alterar o `Dockerfile` ou as dependências.

Para encerrar, pressione `Ctrl+C` e execute:

```bash
docker compose down
```

### Usar o VS Code sem instalar Node.js no computador

Instale a extensão **Dev Containers** do VS Code e execute **Dev Containers: Reopen in Container** pela Paleta de Comandos. O editor abrirá o projeto dentro do mesmo container, onde estão instalados TypeScript e os tipos do React; assim, o IntelliSense e os diagnósticos JSX conseguem encontrá-los.

## O que este exemplo cobre:

1. **Design Patterns em React (`src/components/SensorMonitor/`)**:
   - **Compound Components**: `SensorMonitor`, `SensorMonitor.Header` e `SensorMonitor.SummaryMetrics` compartilham estado via Context API, reduzindo *prop drilling*.
   - **Componente de apresentação**: `MetricCard.tsx` recebe props e exibe uma métrica.
   - **Higher-Order Component (HOC)**: `src/hoc/withTelemetryGuard.tsx` verifica as props de conexão/planta antes de renderizar o painel.

2. **Cache e Estado Assíncrono de Alta Carga (`src/hooks/useTelemetryCache.ts`)**:
   - Implementação didática de um cache em memória com estratégia *Stale-While-Revalidate (SWR)*, deduplicação de requisições em voo (*in-flight deduplication*) e *polling* controlado para evitar sobrecarga de rede.

3. **Performance e Alto Volume de Dados (`src/components/SensorMonitor/VirtualizedSensorList.tsx`)**:
   - **Virtualização (Windowing)**: Renderiza apenas as linhas próximas ao viewport, mesmo com 10.000 sensores.
   - **Memoização**: Demonstra `React.memo`, `useMemo` e `useCallback` em pontos específicos.

4. **Decisões de Arquitetura (`ARCHITECTURE_DECISIONS.md`)**:
   - Documento de *Architecture Decision Record (ADR)* explicando os trade-offs técnicos feitos neste projeto.
