import { useCartStore } from '../../store/cartStore'
import { type HomeProduct } from '../../store/storefrontDataStore'
import BaseProductCard from '../base/BaseProductCard'

export default function HomeProductCard({ product }: { product: HomeProduct }) {
  const { addItem, openDrawer } = useCartStore()

  return (
    <BaseProductCard
      id={product.id}
      name={product.name}
      label={product.tag}
      description={product.description}
      price={product.price}
      image={product.image}
      onAdd={() => {
        addItem({
          id: Number(product.id),
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
          category: product.tag,
          stock: 99,
        })
        openDrawer()
      }}
    />
  )
}
