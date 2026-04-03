import { useEffect, useState } from 'react';

export default function RadarChart({ data, size = 280, maxValue = 10 }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const center = size / 2;
  const radius = size * 0.36;
  const angleStep = (2 * Math.PI) / data.length;
  const startAngle = -Math.PI / 2; // Start from top

  function getPoint(index, value) {
    const angle = startAngle + index * angleStep;
    const r = (value / maxValue) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  }

  function getPolygonPoints(scale) {
    return data
      .map((_, i) => {
        const p = getPoint(i, maxValue * scale);
        return `${p.x},${p.y}`;
      })
      .join(' ');
  }

  function getDataPoints() {
    return data
      .map((d, i) => {
        const p = getPoint(i, mounted ? d.value : 0);
        return `${p.x},${p.y}`;
      })
      .join(' ');
  }

  function getLabelPosition(index) {
    const angle = startAngle + index * angleStep;
    const r = radius + 22;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ display: 'block', margin: '0 auto' }}
    >
      {/* Grid pentagons */}
      {[0.25, 0.5, 0.75, 1].map(scale => (
        <polygon
          key={scale}
          points={getPolygonPoints(scale)}
          fill="none"
          stroke="var(--border)"
          strokeWidth="1"
        />
      ))}

      {/* Axis lines */}
      {data.map((_, i) => {
        const p = getPoint(i, maxValue);
        return (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={p.x}
            y2={p.y}
            stroke="var(--border)"
            strokeWidth="1"
          />
        );
      })}

      {/* Data polygon */}
      <polygon
        points={getDataPoints()}
        fill="var(--blue-pale)"
        stroke="var(--blue)"
        strokeWidth="2"
        style={{
          transition: 'all 600ms ease-out',
          opacity: mounted ? 0.85 : 0,
        }}
      />

      {/* Data points */}
      {data.map((d, i) => {
        const p = getPoint(i, mounted ? d.value : 0);
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={4}
            fill="var(--blue)"
            style={{ transition: 'all 600ms ease-out' }}
          />
        );
      })}

      {/* Labels */}
      {data.map((d, i) => {
        const pos = getLabelPosition(i);
        return (
          <text
            key={i}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--text-2)"
            fontSize="11"
            fontFamily="'Plus Jakarta Sans', sans-serif"
          >
            {d.label}
          </text>
        );
      })}
    </svg>
  );
}
