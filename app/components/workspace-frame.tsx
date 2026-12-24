"use client";

import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";

export const EmbeddedWorkspace = createContext<URLSearchParams | null>(null);
export function useWorkspaceParams() { return useContext(EmbeddedWorkspace); }

export function ToolFrame({ children, className }: { children: ReactNode; className?: string }) {
  const embedded = useWorkspaceParams();
  return embedded ? <section className={className}>{children}</section> : <main className={className}>{children}</main>;
}
export function ToolTitle(props: HTMLAttributes<HTMLHeadingElement>) {
  const embedded = useWorkspaceParams();
  return embedded ? <h2 {...props}/> : <h1 {...props}/>;
}