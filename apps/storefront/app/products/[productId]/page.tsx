import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { productPageProps } from "../../../src/shop-props";
import { ProductArt } from "../../product-art";
import { PayPalCheckout } from "./paypal-checkout";

// Read the environment per request, so the build holds no PayPal value.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ productId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const props = productPageProps((await params).productId, {});
  return { title: props ? `${props.product.name} · Kikapu Studio` : "Kikapu Studio" };
}

export default async function ProductPage({ params }: Params) {
  const props = productPageProps((await params).productId, process.env);
  if (!props) notFound();
  const { product, checkout } = props;

  return (
    <main className="flex flex-col items-start gap-5">
      <Link href="/" className="mn-button mn-button--plain">
        <ChevronLeft strokeWidth={2.1} aria-hidden="true" />
        <span>Back to shop</span>
      </Link>
      <div className="grid w-full items-start gap-5 md:grid-cols-2">
        <div data-meniscus="product" className="cs-product pb-2!">
          <ProductArt productId={product.id} />
        </div>
        <div className="flex flex-col gap-5 md:py-4">
          <div className="px-1">
            <h1 className="page-title text-balance">{product.name}</h1>
            <p className="mt-2 text-title font-regular text-ink-muted">{product.description}</p>
            <p className="mt-4 text-title font-semibold tabular-nums">{product.price}</p>
          </div>
          <section
            aria-label="Checkout"
            data-meniscus="card"
            className="mn-card flex flex-col gap-3.5"
          >
            <h2 className="mn-title">Checkout</h2>
            {checkout.ready ? (
              <PayPalCheckout productId={product.id} clientId={checkout.clientId} />
            ) : (
              <p className="text-ink-muted">{checkout.message}</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
