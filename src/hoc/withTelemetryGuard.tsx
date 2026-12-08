import React, { ComponentType } from 'react';

export interface WithTelemetryGuardProps {
  isConnected: boolean;
  facilityId: string;
}

/**
 * Higher-Order Component (HOC)
 * Demonstra o uso de HOCs para aplicar regras transversais.
 *
 * Encapsula regras transversais (cross-cutting concerns): valida se o gateway IoT
 * da planta industrial está online antes de renderizar componentes críticos.
 */
export function withTelemetryGuard<P extends object>(
  WrappedComponent: ComponentType<P>,
  moduleName: string
) {
  const GuardedComponent: React.FC<P & WithTelemetryGuardProps> = ({
    isConnected,
    facilityId,
    ...rest
  }) => {
    if (!facilityId) {
      return (
        <div role="alert" style={{ padding: 16, border: '1px solid #f59e0b', borderRadius: 8 }}>
          <strong>Planta não selecionada:</strong> Selecione uma unidade industrial para carregar {moduleName}.
        </div>
      );
    }

    if (!isConnected) {
      return (
        <div role="alert" style={{ padding: 16, border: '1px solid #ef4444', borderRadius: 8 }}>
          <strong>Gateway Offline ({facilityId}):</strong> Exibindo último estado em cache para {moduleName}. Tentando reconectar...
        </div>
      );
    }

    return <WrappedComponent {...(rest as P)} />;
  };

  GuardedComponent.displayName = `withTelemetryGuard(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

  return GuardedComponent;
}
