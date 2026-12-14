import type { Metadata } from "next";
import GarageClient from "./GarageClient";

export const metadata: Metadata = {
  title: "My Garage | Offset Lab",
  robots: { index: false, follow: false },
};

export default function GaragePage() {
  return <GarageClient />;
}
