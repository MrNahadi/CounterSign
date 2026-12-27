import Link from "next/link";
import { shopListProps } from "../src/shop-props";
import { ProductArt } from "./product-art";

export default function ShopPage() {
  const products = shopListProps();
  return (
    <main>
      <h1 className="page-title text-balance">Kikapu Studio</h1>
      <p className="mt-2 text-title font-regular text-ink-muted">
        Handwoven baskets and bags from Kisumu.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-3.5 md:grid-cols-3 panel:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <Link href={product.href} data-meniscus="product" className="cs-product">
              <ProductArt productId={product.id} />
              <span className="cs-product__t flex flex-1 flex-col gap-1">
                <span className="font-semibold">{product.name}</span>
                <span className="text-support text-ink-muted">{product.description}</span>
                <span className="mt-auto pt-2 font-control tabular-nums">{product.price}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
