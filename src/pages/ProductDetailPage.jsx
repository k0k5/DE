import { useState } from "react";
import { enrichProduct } from "../utils/catalogLogic";

function ProductDetailPage({
  product,
  orders,
  categories,
  user,
  onBack,
  onConfirmOrder,
}) {
  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [draft, setDraft] = useState([]);

  if (!product) {
    return (
      <div className="container">
        <button type="button" className="btn" onClick={onBack}>
          ← Назад
        </button>
        <p>Товар не найден.</p>
      </div>
    );
  }

  const enriched = enrichProduct(product, categories, orders);
  const selectedVariant = enriched.variants.find((v) => v.id === variantId);

  const handleQuantityChange = (e) => {
    const raw = e.target.value;
    if (!/^\d*$/.test(raw)) {
      setFieldError("Введите целое положительное число.");
      return;
    }
    if (selectedVariant && Number(raw) > selectedVariant.quantity) {
      setFieldError(`Доступно не более ${selectedVariant.quantity} шт.`);
      return;
    }
    setFieldError("");
    setQuantity(raw);
  };

  const handleAdd = () => {
    if (!selectedVariant) {
      setFieldError("Выберите вариант.");
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setFieldError("Укажите количество больше нуля.");
      return;
    }
    if (qty > selectedVariant.quantity) {
      setFieldError(`Доступно не более ${selectedVariant.quantity} шт.`);
      return;
    }
    setDraft([
      ...draft,
      {
        product_id: enriched.id,
        variant_id: selectedVariant.id,
        product_name: enriched.name,
        manufacturer_name: enriched.manufacturer_name,
        size: selectedVariant.size,
        quantity: qty,
        unit_price: enriched.discountedPrice,
      },
    ]);
    setQuantity("");
    setVariantId(null);
    setFieldError("");
  };

  const handleConfirm = () => {
    if (!user) {
      setFieldError("Войдите, чтобы оформить заказ.");
      return;
    }
    if (!draft.length) {
      setFieldError("Добавьте хотя бы одну позицию.");
      return;
    }
    onConfirmOrder(draft);
  };

  const imgSrc =
    enriched.image && enriched.image.trim()
      ? enriched.image
      : "/picture.png";

  return (
    <div className="container">
      <div className="panel">
        <div className="page-bar">
          <h1>Карточка товара</h1>
          <button type="button" className="btn" onClick={onBack}>
            ← Назад
          </button>
        </div>

        <div className="detail-grid">
          <img
            className="detail-image"
            src={imgSrc}
            alt={enriched.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/picture.png";
            }}
          />
          <div>
            <h2>
              {enriched.manufacturer_name} | {enriched.name}
            </h2>
            <p>
              <strong>Категория:</strong> {enriched.categoryName}
            </p>
            <p>
              <strong>Состав:</strong> {enriched.composition}
            </p>
            <p>
              <strong>Описание:</strong> {enriched.description}
            </p>
            <p>
              <strong>Остаток:</strong> {enriched.stockLabel} (всего{" "}
              {enriched.totalStock} шт.)
            </p>
            <p>
              <strong>Цена:</strong>{" "}
              {enriched.discountPercent > 0 && (
                <span className="price-old">{enriched.base_price} ₽</span>
              )}{" "}
              <span className="price-current">
                {enriched.discountedPrice} ₽
              </span>
              {enriched.discountPercent > 0 && (
                <span className="discount-badge">
                  Скидка −{enriched.discountPercent}%
                </span>
              )}
            </p>

            <h3>Выберите вариант (вес/размер)</h3>
            <div className="size-buttons">
              {enriched.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`size-btn ${variantId === v.id ? "active" : ""}`}
                  disabled={v.quantity === 0}
                  onClick={() => {
                    setVariantId(v.id);
                    setFieldError("");
                  }}
                >
                  {v.size} ({v.quantity} шт.)
                </button>
              ))}
            </div>

            <h3>Количество</h3>
            <input
              type="text"
              className="input"
              value={quantity}
              onChange={handleQuantityChange}
              placeholder="Введите количество"
              disabled={!selectedVariant}
            />
            {fieldError && <p className="field-hint">{fieldError}</p>}

            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn"
                onClick={handleAdd}
                disabled={!selectedVariant}
              >
                Добавить в заказ
              </button>
            </div>

            <h3>Черновик заказа</h3>
            {draft.length === 0 ? (
              <p className="field-hint">Пока пусто.</p>
            ) : (
              <ul>
                {draft.map((it) => (
                  <li key={it.variant_id}>
                    {it.manufacturer_name} | {it.product_name} — {it.size} —{" "}
                    {it.quantity} шт. × {it.unit_price} ₽{" "}
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() =>
                        setDraft(draft.filter((d) => d.variant_id !== it.variant_id))
                      }
                    >
                      Убрать
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {user && (
              <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirm}
                >
                  Подтвердить заказ
                </button>
                <button type="button" className="btn" onClick={onBack}>
                  Отказаться
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;