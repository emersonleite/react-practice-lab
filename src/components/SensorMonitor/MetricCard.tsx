import React from 'react';

export interface MetricCardProps {
  label: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
}

/**
 * Presentational Component (Puro)
 * Demonstra um componente de apresentação otimizado para evitar re-renderizações desnecessárias.
 *
 * Não possui efeitos colaterais nem acesso direto a APIs.
 * Envolvido em React.memo para evitar re-renderizações caso os valores não mudem.
 */
export const MetricCard: React.FC<MetricCardProps> = React.memo(
  ({ label, value, unit, status }) => {
    const borderColors: Record<MetricCardProps['status'], string> = {
      normal: '#10b981',
      warning: '#f59e0b',
      critical: '#ef4444',
    };

    return (
      <div
        style={{
          borderLeft: `4px solid ${borderColors[status]}`,
          padding: '12px 16px',
          background: '#f8fafc',
          borderRadius: 6,
          minWidth: 160,
        }}
      >
        <div style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>{label}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginTop: 4 }}>
          {value} <span style={{ fontSize: 14, fontWeight: 400 }}>{unit}</span>
        </div>
      </div>
    );
  }
);

MetricCard.displayName = 'MetricCard';
