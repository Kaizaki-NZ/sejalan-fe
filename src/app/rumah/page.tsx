import type { Metadata } from "next";
import { Transisi } from "@/komponen/kerangka/Transisi";
import { IsiRumah } from "./IsiRumah";

export const metadata: Metadata = { title: "Katalog rumah" };

export default function HalamanRumah() {
  return (
    <Transisi>
      <IsiRumah />
    </Transisi>
  );
}
