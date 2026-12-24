"use client";

import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

export const EmbeddedWorkspace = createContext<URLSearchParams | null>(null);
export function useWorkspaceParams() {
  const embedded = useContext(EmbeddedWorkspace);
  const route = useSearchParams();
  return embedded ?? route;
}

export function ToolFrame({ children, className }: { children: ReactNode; className?: string }) {
  const embedded = useContext(EmbeddedWorkspace);
  return embedded ? <section className={className}>{children}</section> : <main className={className}>{children}</main>;
}
export function ToolTitle(props: HTMLAttributes<HTMLHeadingElement>) {
  const embedded = useContext(EmbeddedWorkspace);
  return embedded ? <h2 {...props}/> : <h1 {...props}/>;
}
