import { WallLink } from "@/components/Motion";

export default function NotFound() {
  return (
    <div className="page grid min-h-[80svh] content-center gap-8 pt-28">
      <h1 className="display text-[clamp(3rem,8vw,8rem)]">This room is not here</h1>
      <p className="max-w-[26em]">The page may have been moved or renamed.</p>
      <p>
        <WallLink href="/work" className="button">
          See all the work
        </WallLink>
      </p>
    </div>
  );
}
