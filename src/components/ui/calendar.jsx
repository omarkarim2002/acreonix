"use client"

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths, isToday, getYear, getMonth, setYear, setMonth } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const daysOfWeek = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function Calendar({
  className,
  month: currentMonth,
  onMonthChange,
  selected,
  onSelect,
  mode = "single",
  ...props
}) {
  const [month, setMonth] = React.useState(currentMonth || new Date());

  React.useEffect(() => {
    if (currentMonth) {
      setMonth(currentMonth);
    }
  }, [currentMonth]);

  const handleMonthChange = (newMonth) => {
    setMonth(newMonth);
    if (onMonthChange) {
      onMonthChange(newMonth);
    }
  };
  
  const handleYearSelect = (year) => {
    const newMonth = setYear(month, parseInt(year));
    handleMonthChange(newMonth);
  };
  
  const handleMonthSelect = (monthIndex) => {
    const newMonth = setMonth(month, parseInt(monthIndex));
    handleMonthChange(newMonth);
  };

  const firstDayOfMonth = startOfMonth(month);
  const lastDayOfMonth = endOfMonth(month);

  const daysInMonth = eachDayOfInterval({
    start: firstDayOfMonth,
    end: lastDayOfMonth,
  });

  const startingDayIndex = getDay(firstDayOfMonth);
  const emptyCells = Array.from({ length: startingDayIndex });

  const getDayClassName = (day) => {
    const isSelected = selected && isSameDay(day, selected);
    const isTodayDate = isToday(day);

    return cn(
      "h-9 w-9 flex items-center justify-center rounded-md text-sm cursor-pointer transition-colors",
      "hover:bg-slate-100",
      !isSelected && isTodayDate && "bg-slate-100 text-slate-900 font-semibold",
      isSelected ? "bg-slate-900 text-white hover:bg-slate-800" : "text-slate-800",
    );
  };

  const currentYearVal = getYear(month);
  const yearOptions = Array.from({ length: 101 }, (_, i) => currentYearVal - 50 + i);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className={cn("p-3 bg-white border rounded-lg shadow-sm w-full", className)} {...props}>
      <div className="flex justify-between items-center mb-4">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => handleMonthChange(subMonths(month, 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        
        <div className="flex items-center gap-2">
          <Select value={getMonth(month).toString()} onValueChange={handleMonthSelect}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {monthNames.map((name, index) => (
                <SelectItem key={name} value={index.toString()}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={currentYearVal.toString()} onValueChange={handleYearSelect}>
            <SelectTrigger className="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {yearOptions.map(year => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => handleMonthChange(addMonths(month, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {daysOfWeek.map((day) => (
          <div key={day} className="text-xs font-medium text-center text-slate-500">{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {emptyCells.map((_, index) => <div key={`empty-${index}`} />)}
        {daysInMonth.map((day) => (
          <button
            key={day.toISOString()}
            onClick={() => onSelect(day)}
            className={getDayClassName(day)}
            type="button"
          >
            {format(day, "d")}
          </button>
        ))}
      </div>
    </div>
  );
}

Calendar.displayName = "Calendar";
export { Calendar };