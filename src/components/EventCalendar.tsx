"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

const formatDateParam = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const EventCalendar = () => {
  const [value, setValue] = useState<Value>(new Date());
  const router = useRouter();

  const handleChange = (nextValue: Value) => {
    setValue(nextValue);
    if (nextValue instanceof Date) {
      router.push(`?date=${formatDateParam(nextValue)}`);
    }
  };

  return <Calendar onChange={handleChange} value={value} />;
};

export default EventCalendar;