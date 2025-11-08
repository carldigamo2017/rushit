import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { SelectSingleEventHandler } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// TODO: SelectSingleEventHandler is depreciated and will be removed in the future.
// need to find another way to fix this.
type Props = {
  value?: Date;
  onChange?: SelectSingleEventHandler;
  disabled?: boolean;
  isReadOnly?: boolean;
};

export const DatePicker = ({
  value,
  onChange,
  disabled,
  isReadOnly = true,
}: Props) => {
  // const [date, setDate] = React.useState<Date | undefined>(value);
  const [month, setMonth] = React.useState<Date | undefined>(value);

  return (
    <Popover modal={false}>
      <PopoverTrigger asChild>
        <Button
          disabled={disabled}
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
          )}
          onClick={(e) => {
            if (isReadOnly) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
        >
          <CalendarIcon className="size-4 mr-2" />
          {value ? format(value, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent             
        className="w-auto overflow-hidden p-0"
        align="end"
        alignOffset={-8}
        sideOffset={10}
      >
        <Calendar
          mode="single"
          selected={value}
          captionLayout="dropdown"
          month={month}
          onMonthChange={setMonth}
          onSelect={onChange}
          disabled={disabled || ((date) =>
            date > new Date() || date < new Date("1900-01-01"))
          }
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
};