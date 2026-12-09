import { Armchair, BedDouble, Bus, CarFront, KeyRound, Landmark, Map, Plane, ShieldCheck, Signal, Zap, type LucideProps } from "lucide-react";

const ICONS: Record<string, React.ComponentType<LucideProps>> = {
  flights: Plane, stays: BedDouble, transfers: CarFront, esim: Signal, "car-rental": KeyRound, attractions: Landmark,
  insurance: ShieldCheck, tours: Map, lounge: Armchair, "fast-track": Zap, bus: Bus,
};

export function VIcon({ v, ...p }: { v: string } & LucideProps) {
  const I = ICONS[v] ?? Map;
  return <I {...p} />;
}
