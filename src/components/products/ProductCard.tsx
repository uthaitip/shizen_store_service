import { Product } from '../../types'
import { useCartStore } from '../../store/cartStore'
import BaseProductCard from '../base/BaseProductCard'

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, openDrawer } = useCartStore()

  return (
    <BaseProductCard
      id={product.id}
      name={product.name}
      label={product.category}
      description={product.description}
      price={product.price}
      image={product.image}
      stock={product.stock}
      onAdd={() => { addItem(product); openDrawer() }}
    />
  )
}
