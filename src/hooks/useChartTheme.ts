import { useMemo } from 'react';

export const useChartTheme = () => {
  const chartTheme = useMemo(() => ({
    color: ['#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
    backgroundColor: 'transparent',
    textStyle: {
      color: '#94A3B8',
      fontFamily: '"Noto Sans SC", sans-serif',
    },
    title: {
      textStyle: {
        color: '#F1F5F9',
        fontSize: 16,
        fontWeight: 600,
      },
      left: 'center',
    },
    tooltip: {
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: 'rgba(6, 182, 212, 0.3)',
      borderWidth: 1,
      textStyle: {
        color: '#F1F5F9',
      },
      extraCssText: 'box-shadow: 0 4px 20px rgba(0,0,0,0.5); backdrop-filter: blur(10px);',
    },
    legend: {
      textStyle: {
        color: '#94A3B8',
      },
      itemGap: 20,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      axisLine: {
        lineStyle: {
          color: 'rgba(148, 163, 184, 0.3)',
        },
      },
      axisLabel: {
        color: '#94A3B8',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(148, 163, 184, 0.1)',
        },
      },
    },
    yAxis: {
      axisLine: {
        lineStyle: {
          color: 'rgba(148, 163, 184, 0.3)',
        },
      },
      axisLabel: {
        color: '#94A3B8',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(148, 163, 184, 0.1)',
        },
      },
    },
  }), []);

  const getLineChartOption = (title: string, xData: string[], series: Array<{ name: string; data: number[]; color?: string }>) => {
    return {
      ...chartTheme,
      title: {
        ...chartTheme.title,
        text: title,
        left: 0,
      },
      tooltip: {
        ...chartTheme.tooltip,
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#06B6D4',
          },
        },
      },
      legend: {
        ...chartTheme.legend,
        top: 0,
        right: 0,
      },
      xAxis: {
        ...chartTheme.xAxis,
        type: 'category',
        data: xData,
        boundaryGap: false,
      },
      yAxis: {
        ...chartTheme.yAxis,
        type: 'value',
      },
      series: series.map(s => ({
        name: s.name,
        type: 'line',
        data: s.data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: {
          width: 2,
          color: s.color || '#06B6D4',
        },
        itemStyle: {
          color: s.color || '#06B6D4',
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: (s.color || '#06B6D4') + '40' },
              { offset: 1, color: (s.color || '#06B6D4') + '05' },
            ],
          },
        },
      })),
    };
  };

  const getPieChartOption = (title: string, data: Array<{ name: string; value: number }>) => {
    return {
      ...chartTheme,
      title: {
        ...chartTheme.title,
        text: title,
      },
      tooltip: {
        ...chartTheme.tooltip,
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        ...chartTheme.legend,
        orient: 'vertical',
        left: 'left',
        top: 'center',
      },
      series: [
        {
          name: '能耗分布',
          type: 'pie',
          radius: ['45%', '75%'],
          center: ['60%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#0F172A',
            borderWidth: 2,
          },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
            color: '#94A3B8',
            fontSize: 12,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: '#F1F5F9',
            },
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(6, 182, 212, 0.5)',
            },
          },
          data,
        },
      ],
    };
  };

  const getBarChartOption = (title: string, xData: string[], series: Array<{ name: string; data: number[]; color?: string }>) => {
    return {
      ...chartTheme,
      title: {
        ...chartTheme.title,
        text: title,
        left: 0,
      },
      tooltip: {
        ...chartTheme.tooltip,
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        ...chartTheme.legend,
        top: 0,
        right: 0,
      },
      xAxis: {
        ...chartTheme.xAxis,
        type: 'category',
        data: xData,
      },
      yAxis: {
        ...chartTheme.yAxis,
        type: 'value',
      },
      series: series.map(s => ({
        name: s.name,
        type: 'bar',
        data: s.data,
        barWidth: '50%',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: s.color || '#06B6D4' },
              { offset: 1, color: (s.color || '#06B6D4') + '60' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      })),
    };
  };

  const getMapOption = (data: Array<{ name: string; value: number }>) => {
    return {
      ...chartTheme,
      tooltip: {
        ...chartTheme.tooltip,
        trigger: 'item',
        formatter: '{b}<br/>运营健康度: {c}%',
      },
      visualMap: {
        min: 0,
        max: 100,
        left: 'left',
        top: 'bottom',
        text: ['高', '低'],
        textStyle: {
          color: '#94A3B8',
        },
        inRange: {
          color: ['#1E293B', '#0369A1', '#06B6D4', '#10B981'],
        },
        calculable: true,
      },
      geo: {
        map: 'china',
        roam: true,
        zoom: 1.2,
        label: {
          show: false,
        },
        itemStyle: {
          areaColor: '#1E293B',
          borderColor: 'rgba(6, 182, 212, 0.3)',
          borderWidth: 1,
        },
        emphasis: {
          itemStyle: {
            areaColor: '#06B6D4',
            shadowBlur: 20,
            shadowColor: 'rgba(6, 182, 212, 0.5)',
          },
          label: {
            show: true,
            color: '#F1F5F9',
          },
        },
      },
      series: [
        {
          name: '运营健康度',
          type: 'map',
          map: 'china',
          data,
        },
      ],
    };
  };

  return {
    chartTheme,
    getLineChartOption,
    getPieChartOption,
    getBarChartOption,
    getMapOption,
  };
};
