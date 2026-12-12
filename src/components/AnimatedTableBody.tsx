"use client";

import { useSearchParams } from "next/navigation";
import React from "react";

const AnimatedTableBody = ({
  children,
  rowSignature,
}: {
  children: React.ReactNode;
  rowSignature: string;
}) => {
  const searchParams = useSearchParams();
  const bodyKey = `${searchParams.toString()}::${rowSignature}`;

  return (
    <tbody key={bodyKey} className="table-rows-animate">
      {children}
    </tbody>
  );
};

export default AnimatedTableBody;
