import { CartView } from "@/components/Cart/cart-view";
import type { Metadata } from "next";
 
export const metadata: Metadata = {
  title: "Shopping bag",
};

export default function CartPage() {
  return <CartView />;
}