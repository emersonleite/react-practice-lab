# ADR-001: Arquitetura de Telemetria em Tempo Real no Frontend

## Contexto
A aplicação precisa exibir dados de milhares de sensores industriais simultaneamente (vibração, temperatura, status operacional) em dispositivos variados, mantendo responsividade.

## Decisões e Trade-offs

### 1. Compound Components vs Props Configuráveis
- **Decisão**: Utilizar *Compound Components* para o widget `SensorMonitor`.
- **Trade-off**: Aumenta ligeiramente a quantidade de arquivos/boilerplate inicial, mas elimina a explosão de props booleanas (`showHeader`, `compactMode`, `customAlertPosition`) e permite que diferentes times de produto montem layouts customizados reutilizando a mesma lógica.

### 2. Cache Stale-While-Revalidate + Deduplicação
- **Decisão**: Implementar camada de cache com TTL e deduplicação de promises em andamento.
- **Trade-off**: O usuário pode ver dados alguns segundos defasados (*stale*) antes da revalidação silenciosa, mas evitamos gargalos de rede quando múltiplos widgets solicitam a telemetria da mesma máquina ao mesmo tempo.

### 3. Virtualização de Lista (Windowing)
- **Decisão**: Renderizar apenas os nós DOM visíveis no viewport (+ overscan).
- **Trade-off**: Perde-se a busca nativa do navegador (`Ctrl+F`) para itens fora da tela, exigindo um filtro/busca próprio na aplicação. Em contrapartida, o tempo de renderização inicial cai de ~1.8s (10.000 nós DOM) para < 16ms.
