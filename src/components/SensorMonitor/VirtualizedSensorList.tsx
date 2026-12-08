import React, { useState, useMemo, useCallback } from 'react';
import { SensorReading } from './SensorMonitor';

interface VirtualizedSensorListProps {
  items: SensorReading[];
  rowHeight?: number;
  viewportHeight?: number;
}

/**
 * Virtualização (Windowing) sem dependências externas
 * Demonstra otimização de performance para aplicações com grande volume de dados.
 *
 * Renderiza apenas os elementos visíveis no viewport atual, garantindo O(1) nós no DOM
 * mesmo com 10.000+ sensores ativos na tela.
 */
export const VirtualizedSensorList: React.FC<VirtualizedSensorListProps> = ({
  items,
  rowHeight = 44,
  viewportHeight = 360,
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const overscan = 5;

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const { visibleItems, startIndex, totalHeight } = useMemo(() => {
    const total = items.length * rowHeight;
    const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2;
    const end = Math.min(items.length, start + visibleCount);

    return {
      visibleItems: items.slice(start, end),
      startIndex: start,
      totalHeight: total,
    };
  }, [items, rowHeight, scrollTop, viewportHeight]);

  return (
    <div
      onScroll={handleScroll}
      style={{
        height: viewportHeight,
        overflowY: 'auto',
        border: '1px solid #cbd5e1',
        borderRadius: 6,
        position: 'relative',
      }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map((sensor, idx) => {
          const actualIndex = startIndex + idx;
          return (
            <div
              key={sensor.id}
              style={{
                position: 'absolute',
                top: actualIndex * rowHeight,
                left: 0,
                right: 0,
                height: rowHeight,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 16px',
                borderBottom: '1px solid #f1f5f9',
                background: sensor.status === 'critical' ? '#fef2f2' : '#ffffff',
                boxSizing: 'border-box',
              }}
            >
              <span>
                <strong>{sensor.machineName}</strong> <small>({sensor.id})</small>
              </span>
              <span>
                Vibração: <strong>{sensor.vibrationRms} mm/s</strong> | Temp: {sensor.temperatureC}°C
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
