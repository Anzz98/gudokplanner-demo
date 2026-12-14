import { useEffect, useRef } from 'react';
import {
  ArcElement,
  Chart,
  DoughnutController,
  Legend,
  Tooltip,
} from 'chart.js';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

interface CategoryDoughnutChartProps {
  data: [number, number, number, number];
}

export default function CategoryDoughnutChart({ data }: CategoryDoughnutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart<'doughnut'> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['OTT/영상', '음악', '쇼핑/멤버십', 'AI/생산성'],
        datasets: [
          {
            data,
            backgroundColor: ['#ff0080', '#50e3c2', '#0070f3', '#7928ca'],
            borderColor: '#ffffff',
            borderWidth: 2,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#4d4d4d',
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 14,
              font: {
                family: "'Geist', 'Inter', sans-serif",
                size: 12,
                weight: 400,
              },
            },
          },
        },
        cutout: '72%',
      },
    });

    chartRef.current = chart;

    return () => {
      chart.destroy();
      chartRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.data.datasets[0].data = data;
      chartRef.current.update();
    }
  }, [data]);

  return (
    <div className="relative w-full h-48 flex items-center justify-center">
      <canvas ref={canvasRef} />
    </div>
  );
}
