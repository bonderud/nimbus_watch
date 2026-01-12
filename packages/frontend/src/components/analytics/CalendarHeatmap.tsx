// Calendar Heatmap Component

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getHeatmapIntensity } from './chartUtils';

interface CalendarHeatmapProps {
  data: Record<string, number>; // date -> count
  title: string;
  onDateClick?: (date: string) => void;
}

export function CalendarHeatmap({
  data,
  title,
  onDateClick,
}: CalendarHeatmapProps) {
  const { weeks, maxCount, year, month } = useMemo(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const weeks: (number | null)[][] = [];
    let currentWeek: (number | null)[] = new Array(startDayOfWeek).fill(null);

    for (let day = 1; day <= daysInMonth; day++) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    const maxCount = Math.max(...Object.values(data), 1);

    return { weeks, maxCount, year, month };
  }, [data]);

  const getDateKey = (day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{monthName}</p>
      </CardHeader>
      <CardContent>
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div 
              key={day} 
              className="text-xs text-center text-muted-foreground font-medium"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar body */}
        <div className="space-y-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-7 gap-1">
              {week.map((day, dayIndex) => {
                if (day === null) {
                  return (
                    <div 
                      key={dayIndex} 
                      className="aspect-square rounded-sm"
                    />
                  );
                }

                const dateKey = getDateKey(day);
                const count = data[dateKey] || 0;

                return (
                  <div
                    key={dayIndex}
                    className={cn(
                      'aspect-square rounded-sm flex flex-col items-center justify-center text-xs relative',
                      getHeatmapIntensity(count, maxCount),
                      onDateClick && 'cursor-pointer hover:ring-2 hover:ring-primary',
                      count > 0 && 'text-foreground',
                      count === 0 && 'text-muted-foreground'
                    )}
                    onClick={() => onDateClick?.(dateKey)}
                    title={`${dateKey}: ${count} events`}
                  >
                    <span className="font-medium">{day}</span>
                    {count > 0 && (
                      <span className="text-[10px] leading-none">{count}</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 bg-gray-100 rounded-sm" />
            <div className="w-4 h-4 bg-blue-200 rounded-sm" />
            <div className="w-4 h-4 bg-blue-300 rounded-sm" />
            <div className="w-4 h-4 bg-blue-400 rounded-sm" />
            <div className="w-4 h-4 bg-blue-500 rounded-sm" />
          </div>
          <span>More</span>
        </div>
      </CardContent>
    </Card>
  );
}
