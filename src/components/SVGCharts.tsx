/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

// === DYNAMIC BAR CHART FOR MEETING COUNTS ===
interface MonthlyData {
  monthName: string;
  count: number;
}

interface MonthlyBarChartProps {
  data: MonthlyData[];
}

export const MonthlyBarChart: React.FC<MonthlyBarChartProps> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 font-medium">
        Tidak ada data pertemuan untuk ditampilkan.
      </div>
    );
  }

  const maxCount = Math.max(...data.map(d => d.count), 4); // minimum ceiling of 4 for better proportions
  const height = 180;
  const width = 450;
  const paddingX = 40;
  const paddingY = 20;
  
  const chartHeight = height - paddingY * 2;
  const chartWidth = width - paddingX * 2;
  const barWidth = Math.min(32, chartWidth / data.length * 0.5);
  const colWidth = chartWidth / data.length;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible select-none"
      >
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = paddingY + chartHeight * (1 - ratio);
          const val = Math.round(maxCount * ratio);
          return (
            <g key={i} className="opacity-45">
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="4 4"
                className="text-slate-300 dark:text-slate-700"
              />
              <text
                x={paddingX - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Dynamic Bars */}
        {data.map((d, idx) => {
          const barHeight = (d.count / maxCount) * chartHeight;
          const x = paddingX + idx * colWidth + (colWidth - barWidth) / 2;
          const y = paddingY + chartHeight - barHeight;

          return (
            <g
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {/* Background hover pillar */}
              <rect
                x={paddingX + idx * colWidth}
                y={paddingY}
                width={colWidth}
                height={chartHeight}
                fill="currentColor"
                className="text-slate-100/0 hover:text-slate-100/5 dark:hover:text-slate-800/10 transition-colors"
              />

              {/* Glowing gradient bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 4)} // at least 4px tall to be visible
                rx={4}
                className="fill-primary dark:fill-accent transition-all duration-300"
                style={{
                  filter: hoveredIdx === idx ? 'drop-shadow(0 0 6px rgba(67, 97, 238, 0.4))' : 'none'
                }}
              />

              {/* Number on top of bar on hover */}
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                className={`font-mono text-xs font-semibold fill-slate-700 dark:fill-slate-200 transition-opacity duration-200 ${
                  hoveredIdx === idx ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {d.count}
              </text>

              {/* Monthly labels */}
              <text
                x={paddingX + idx * colWidth + colWidth / 2}
                y={height - 2}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 font-sans text-[11px] font-medium"
              >
                {d.monthName}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};


// === DYNAMIC RADAR CHART FOR ASPECT SCORES ===
interface RadarChartProps {
  scores: {
    akademik: number;   // 1 to 3
    karakter: number;   // 1 to 3
    keterampilan: number; // 1 to 3
    sosial: number;     // 1 to 3
    kesehatan: number;  // 1 to 3
  };
  labels?: string[];
  size?: number;
}

export const AspectRadarChart: React.FC<RadarChartProps> = ({
  scores,
  labels = ['Akademik', 'Karakter', 'Keterampilan', 'Sosial', 'Kesehatan'],
  size = 320
}) => {
  const cx = size / 2;
  const cy = size / 2 - 10;
  const maxVal = 3;
  const radius = (size / 2) * 0.65;

  const numAxes = 5;

  // Compute angle coordinate helper minus 90 deg so item 0 is pointing straight up
  const getCoordinates = (axisIndex: number, value: number) => {
    const angle = (2 * Math.PI / numAxes) * axisIndex - Math.PI / 2;
    const r = (value / maxVal) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  };

  // Generate background rings/polygons for scores 1, 2, 3
  const backgroundPolygons = [1, 2, 3].map(level => {
    const points = Array.from({ length: numAxes }).map((_, i) => {
      const coords = getCoordinates(i, level);
      return `${coords.x},${coords.y}`;
    }).join(' ');
    return points;
  });

  // Calculate actual user data points
  const activeScores = [
    scores.akademik,
    scores.karakter,
    scores.keterampilan,
    scores.sosial,
    scores.kesehatan
  ];

  const activePoints = activeScores.map((score, i) => {
    const coords = getCoordinates(i, score);
    return `${coords.x},${coords.y}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-white/5 dark:bg-slate-900/40 rounded-2xl border border-white/10 shadow-sm">
      <svg width={size} height={size} className="overflow-visible select-none">
        {/* Background Grid Lines (Axes spokes radiating from center) */}
        {Array.from({ length: numAxes }).map((_, i) => {
          const outerRingCoords = getCoordinates(i, 3);
          const angle = (2 * Math.PI / numAxes) * i - Math.PI / 2;
          const labelCoords = {
            x: cx + (radius + 20) * Math.cos(angle),
            y: cy + (radius + 15) * Math.sin(angle)
          };

          return (
            <g key={i}>
              {/* Spoke */}
              <line
                x1={cx}
                y1={cy}
                x2={outerRingCoords.x}
                y2={outerRingCoords.y}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth={1}
                strokeDasharray="2 2"
              />
              {/* Aspect text label */}
              <text
                x={labelCoords.x}
                y={labelCoords.y + 4}
                textAnchor={
                  Math.abs(labelCoords.x - cx) < 10 
                    ? 'middle' 
                    : labelCoords.x > cx ? 'start' : 'end'
                }
                className="fill-slate-600 dark:fill-slate-300 font-sans text-[11px] font-semibold"
              >
                {labels[i]}
              </text>
            </g>
          );
        })}

        {/* Concentric Background Grid Polygons */}
        {backgroundPolygons.map((points, idx) => {
          const isOuter = idx === 2;
          return (
            <polygon
              key={idx}
              points={points}
              fill="none"
              className={`${
                isOuter 
                  ? 'stroke-slate-400 dark:stroke-slate-600' 
                  : 'stroke-slate-300/60 dark:stroke-slate-700/60'
              }`}
              strokeWidth={1}
            />
          );
        })}

        {/* Small scale tick text */}
        {[1, 2, 3].map(level => {
          const coords = getCoordinates(0, level); // put indicators along top axis
          const labelText = level === 1 ? 'Kurang' : level === 2 ? 'Cukup' : 'Baik';
          return (
            <text
              key={level}
              x={coords.x + 6}
              y={coords.y + 3}
              className="fill-slate-400 dark:fill-slate-500 font-mono text-[9px] font-medium"
            >
              {labelText}
            </text>
          );
        })}

        {/* The Scored Area Polygon */}
        <polygon
          points={activePoints}
          fill="rgba(67, 97, 238, 0.22)"
          stroke="#4361EE"
          strokeWidth={2.5}
          className="dark:fill-accent/20 dark:stroke-accent transition-all duration-500"
        />

        {/* Dots on Vertices */}
        {activeScores.map((score, i) => {
          const coords = getCoordinates(i, score);
          return (
            <g key={i}>
              <circle
                cx={coords.x}
                cy={coords.y}
                r={5.5}
                className="fill-white dark:fill-slate-800 stroke-primary dark:stroke-accent"
                strokeWidth={2}
              />
              {/* Highlight active score value near dot */}
              <text
                cx={coords.x}
                cy={coords.y}
                x={coords.x}
                y={coords.y - 10}
                textAnchor="middle"
                className="fill-primary dark:fill-accent font-sans font-extrabold text-[10px]"
              >
                {score === 3 ? '😊' : score === 2 ? '😐' : '😞'}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
