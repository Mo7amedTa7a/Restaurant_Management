/**
 * Groups paired "سادة" and "موتزاريلا" products within the same category
 * into a single dual-option POS card while preserving distinct DB product IDs.
 */

const PLAIN_SUFFIX = ' سادة';
const MOZZARELLA_SUFFIX = ' موتزاريلا';

const getVariantInfo = (name = '') => {
  const trimmed = name.trim();
  if (trimmed.endsWith(PLAIN_SUFFIX)) {
    return {
      variant: 'plain',
      baseName: trimmed.slice(0, -PLAIN_SUFFIX.length).trim(),
    };
  }
  if (
    trimmed.endsWith(MOZZARELLA_SUFFIX) &&
    !trimmed.startsWith('إضافة') &&
    !trimmed.startsWith('صوص')
  ) {
    return {
      variant: 'mozzarella',
      baseName: trimmed.slice(0, -MOZZARELLA_SUFFIX.length).trim(),
    };
  }
  return null;
};

export function groupPosProducts(products = []) {
  const result = [];
  const pairIndexByKey = new Map();

  for (const product of products) {
    const info = getVariantInfo(product.name);
    if (!info) {
      result.push({
        key: `single-${product.id}`,
        type: 'single',
        title: product.name,
        description: product.description || null,
        category_id: product.category_id,
        product,
      });
      continue;
    }

    const groupKey = `${product.category_id}::${info.baseName}`;
    if (pairIndexByKey.has(groupKey)) {
      const entry = result[pairIndexByKey.get(groupKey)];
      if (info.variant === 'plain') {
        entry.plain = product;
        if (product.description) entry.description = product.description;
      } else {
        entry.mozzarella = product;
        if (!entry.description && product.description) entry.description = product.description;
      }
      entry.type = entry.plain && entry.mozzarella ? 'dual' : 'single';
    } else {
      const idx = result.length;
      pairIndexByKey.set(groupKey, idx);
      result.push({
        key: `group-${groupKey}`,
        type: 'single',
        title: info.baseName,
        description: product.description || null,
        category_id: product.category_id,
        plain: info.variant === 'plain' ? product : null,
        mozzarella: info.variant === 'mozzarella' ? product : null,
        product,
      });
    }
  }

  // Normalize any unpaired items back to their original product title
  return result.map((entry) => {
    if (entry.type === 'dual') return entry;
    const singleProduct = entry.product || entry.plain || entry.mozzarella;
    return {
      key: `single-${singleProduct.id}`,
      type: 'single',
      title: singleProduct.name,
      description: singleProduct.description || null,
      category_id: singleProduct.category_id,
      product: singleProduct,
    };
  });
}
