import type { ReactNode } from "react";

import { PageTitle } from "./page-title";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Ekranın tek birincil eylemi */
  action?: ReactNode;
};

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="grid gap-2">
        <PageTitle>{title}</PageTitle>
        {description ? (
          <div className="text-muted-foreground max-w-prose">{description}</div>
        ) : null}
      </div>
      {action}
    </div>
  );
}
