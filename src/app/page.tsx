import { Suspense } from "react";
import { ShopClient } from "@/components/shop/ShopClient";

export default function HomePage() {
  return (
    <Suspense>
      <ShopClient />
    </Suspense>
  );
}
