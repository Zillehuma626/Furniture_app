# Missing product images

The Flutter app referenced seven images that were never added to the repo. It
drew a broken-image icon in their place. The React Native port shows a
category-icon placeholder instead, so the gap is visible rather than hidden
behind an unrelated photo.

To fix a placeholder, drop the file in this folder and add the `image:` line
back to the matching entry in `mobile/src/constants/products.ts`.

| Product        | Expected file (Flutter) | Suggested name    | Entry in products.ts |
| -------------- | ----------------------- | ----------------- | -------------------- |
| Dining Table   | `table.jpeg`            | `table.jpeg`      | `dining-table`       |
| Trending: Wardrobes | `wardrobes.jpg`    | `wardrobe.jpeg`   | `trending-wardrobes` |
| Trending: Tables    | `tables.jpg`       | `table.jpeg`      | `trending-tables`    |
| Trending: Desks     | `desks.jpg`        | `desk.jpeg`       | `trending-desks`     |

Three further trending entries referenced missing files too, but a suitable
photo already existed, so they use it:

| Product             | Missing file  | Now uses       |
| ------------------- | ------------- | -------------- |
| Trending: Chairs    | `chairs.jpg`  | `chair.jpeg`   |
| Trending: Beds      | `beds.jpg`    | `bed1.jpeg`    |
| Trending: Sofas     | `sofas.jpg`   | `sofa.jpeg`    |

## Adding one

```ts
// mobile/src/constants/products.ts
{
  id: 'dining-table',
  name: 'Dining Table',
  image: require('../../assets/images/table.jpeg'), // add this line
  price: 899.99,
  description: 'Elegant dining table for family dinners.',
  category: 'Table',
},
```

Use JPEG or PNG at roughly 800x800 or larger. `ProductCard` renders at 160pt
tall with `resizeMode: 'cover'`, and the product detail screen at 260pt.
