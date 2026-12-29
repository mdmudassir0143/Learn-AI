import { createContext, type ReactNode } from "react";

export const StepSlot = createContext<HTMLDivElement | null>(null);

export function Plant({ stage = 3 }: { stage?: number }) {
  return <span aria-hidden className="plant" style={{backgroundImage: `url(/grove/plant-${Math.max(1, Math.min(stage, 7))}.png)`}} />;
}

export function Meadow({ where, title, children }: { where: string; title: string; children?: ReactNode }) {
  return <section className="meadow">
    <div className="lead">
      <p className="eyebrow">{where}</p>
      <h1 className={title.length > 44 ? "longTitle" : ""}>{title}</h1>
      {children}
    </div>
  </section>;
}

export function PageTitle({ children, stage }: { children: ReactNode; stage: number }) {
  return <h1 className="pageTitle"><Plant stage={stage} />{children}</h1>;
}
