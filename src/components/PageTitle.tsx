export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="page display pt-28 pb-10 text-[clamp(4.5rem,14.5vw,16rem)] lg:pt-36 lg:pb-14" style={{ "--w": "125%", lineHeight: 0.95 } as React.CSSProperties}>
      {children}
    </h1>
  );
}
