"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

export function AdminPageHeader({
  title, description, icon: Icon, action,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="studio-heading flex flex-wrap items-center justify-between gap-4 mb-6"
    >
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="shrink-0 size-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="size-5" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
        </div>
      </div>
      {action}
    </motion.div>
  );
}
