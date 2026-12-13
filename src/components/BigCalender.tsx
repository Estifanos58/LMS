"use client";

import { Calendar, momentLocalizer, View, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useEffect, useState } from "react";

const localizer = momentLocalizer(moment);

const BigCalendar = ({
  data,
}: {
  data: { title: string; start: Date; end: Date }[];
}) => {
  const [view, setView] = useState<View>(Views.WORK_WEEK);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    if (mediaQuery.matches) {
      setView(Views.DAY);
    }
  }, []);

  const handleOnChangeView = (selectedView: View) => {
    setView(selectedView);
  };

  const calendarNode = (
    <Calendar
      localizer={localizer}
      events={data}
      startAccessor="start"
      endAccessor="end"
      views={["work_week", "day"]}
      view={view}
      style={{ height: "98%" }}
      onView={handleOnChangeView}
      min={new Date(2025, 1, 0, 8, 0, 0)}
      max={new Date(2025, 1, 0, 17, 0, 0)}
    />
  );

  if (view === Views.WORK_WEEK) {
    return (
      <div className="h-full w-full overflow-x-auto">
        <div className="h-full min-w-[640px] md:min-w-0">{calendarNode}</div>
      </div>
    );
  }

  return calendarNode;
};

export default BigCalendar;