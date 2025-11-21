import React from "react";

export const StatRow = ({
  label,
  value,
  unit,
  subtext,
}: {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
}) => (
  <div className="flex justify-between items-end py-2 border-b border-white/5 last:border-0">
    <span className="text-blue-100 text-sm font-medium">{label}</span>
    <div className="text-right">
      <div className="text-xl font-bold text-white tracking-wide">
        {value}{" "}
        <span className="text-sm text-blue-200 font-normal">{unit}</span>
      </div>
      {subtext && <div className="text-xs text-blue-300">{subtext}</div>}
    </div>
  </div>
);
