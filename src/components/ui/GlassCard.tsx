import React from "react";

export const GlassCard = ({
  children,
  className = "",
  title,
  icon: Icon,
  extraHeaderContent,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  icon?: any;
  extraHeaderContent?: React.ReactNode;
}) => (
  <div
    className={`bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-5 shadow-xl text-white ${className}`}
  >
    {title && (
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-5 h-5 text-teal-300" />}
          <h3 className="font-semibold text-lg">{title}</h3>
        </div>
        {extraHeaderContent}
      </div>
    )}
    {children}
  </div>
);
