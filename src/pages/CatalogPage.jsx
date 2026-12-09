import { useState } from "react";
import { enrichProduct } from "../utils/catalogLogic";

function CatalogPage({ products, orders, categories, user, onSelect }) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");

  const enriched = products.map((p) => enrichProduct(p, categories, orders));

  const visible = enriched
    .filter((item) => {
      if (categoryId !== "all" && String(item.category_id) !== categoryId) {
        return false;
      }
      const q = search.trim().toLowerCase();
      if (!q) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.discountedPrice - b.discountedPrice;
      if (sortBy === "price_desc") return b.discountedPrice - a.discountedPrice;
      return 0;
    });

  return (
    <div className="container">
      <div className="page-bar">
        <h1>Каталог спортинвентаря</h1>
      </div>

      {user && (
        <div className="filters-bar">
          <input
            type="text"
            className="input"
            placeholder="Поиск по названию и описанию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="all">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="">Без сортировки</option>
            <option value="price_asc">Цена: по возрастанию</option>
            <option value="price_desc">Цена: по убыванию</option>
          </select>
        </div>
      )}

      <div className="catalog-list">
        {visible.map((product) => {
          const imgSrc =
            product.image && product.image.trim()
              ? product.image
              : "/picture.png";

          return (
            <article
              key={product.id}
              className={
                product.isLowStock ? "product-card low-stock" : "product-card"
              }
              onClick={() => onSelect(product.id)}
            >
              <img
                className="product-thumb"
                src={imgSrc}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/picture.png";
                }}
              />
              <div>
                <h3 className="product-title">
                  {product.manufacturer_name} | {product.name}
                </h3>
                <div className="product-meta">
                  <span>Категория: {product.categoryName}</span>
                  <span>
                    Количество: {product.stockLabel} (всего {product.totalStock}{" "}
                    шт.)
                  </span>
                  <span>Состав: {product.composition}</span>
                </div>
              </div>
              <div className="product-price-col">
                {product.discountPercent > 0 ? (
                  <>
                    <span className="price-old">{product.base_price} ₽</span>
                    <span className="price-current">
                      {product.discountedPrice} ₽
                    </span>
                    <span className="discount-badge">
                      Скидка −{product.discountPercent}%
                    </span>
                  </>
                ) : (
                  <span className="price-current">
                    {product.base_price} ₽
                  </span>
                )}
              </div>
            </article>
          );
        })}
        {visible.length === 0 && <div className="panel">Ничего не найдено.</div>}
      </div>
    </div>
  );
}

export default CatalogPage;