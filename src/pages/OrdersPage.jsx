function OrdersPage({
  orders,
  products,
  user,
  onUpdateOrders,
  onUpdateProducts,
  onBack,
}) {
  const isAdmin = user?.role_code === "admin";

  const handleDeleteOrder = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return;
    }

    const updatedProducts = products.map((p) => {
      const items = order.items.filter((i) => i.product_id === p.id);
      if (items.length === 0) {
        return p;
      }
      return {
        ...p,
        variants: p.variants.map((v) => {
          const match = items.find((i) => i.variant_id === v.id);
          if (!match) {
            return v;
          }
          return { ...v, quantity: v.quantity + match.quantity };
        }),
      };
    });

    onUpdateProducts(updatedProducts);
    onUpdateOrders(orders.filter((o) => o.id !== orderId));
  };

  const handleDeleteItem = (orderId, itemId) => {
    if (!isAdmin) {
      return;
    }
    const order = orders.find((o) => o.id === orderId);
    const item = order.items.find((i) => i.id === itemId);

    const updatedProducts = products.map((p) => {
      if (p.id !== item.product_id) {
        return p;
      }
      return {
        ...p,
        variants: p.variants.map((v) =>
          v.id === item.variant_id
            ? { ...v, quantity: v.quantity + item.quantity }
            : v
        ),
      };
    });

    const updatedOrders = orders.map((o) =>
      o.id === orderId
        ? { ...o, items: o.items.filter((i) => i.id !== itemId) }
        : o
    );

    onUpdateProducts(updatedProducts);
    onUpdateOrders(updatedOrders);
  };

  const handleDateChange = (orderId, newDate) => {
    if (!isAdmin) {
      return;
    }
    onUpdateOrders(
      orders.map((o) =>
        o.id === orderId ? { ...o, order_date: newDate } : o
      )
    );
  };

  return (
    <div className="container">
      <div className="page-bar">
        <h1>Управление заказами ({user.role_name})</h1>
        <button type="button" className="btn" onClick={onBack}>
          ← Назад
        </button>
      </div>

      {orders.length === 0 && <div className="panel">Заказов нет.</div>}

      {orders.map((order) => {
        const total = order.items.reduce(
          (s, i) => s + i.unit_price * i.quantity,
          0
        );
        return (
          <div key={order.id} className="panel">
            <h3>
              Заказ №{order.id} от {order.order_date}
            </h3>

            {isAdmin && (
              <div style={{ marginBottom: 8 }}>
                <label>
                  <strong>Дата заказа: </strong>
                  <input
                    type="date"
                    className="input"
                    value={order.order_date}
                    onChange={(e) =>
                      handleDateChange(order.id, e.target.value)
                    }
                    style={{ width: "auto", display: "inline-block" }}
                  />
                </label>
              </div>
            )}

            <p>
              <strong>Клиент:</strong> {order.client_full_name}
            </p>

            <table className="table">
              <thead>
                <tr>
                  <th>Модель</th>
                  <th>Параметр</th>
                  <th>Кол-во</th>
                  <th>Цена</th>
                  <th>Сумма</th>
                  {isAdmin && <th>Действие</th>}
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.manufacturer_name} | {item.product_name}
                    </td>
                    <td>{item.size}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unit_price} ₽</td>
                    <td>{item.unit_price * item.quantity} ₽</td>
                    {isAdmin && (
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => handleDeleteItem(order.id, item.id)}
                        >
                          Удалить позицию
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            <p style={{ marginTop: 10 }}>
              <strong>Итого: {total} ₽</strong>
            </p>

            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleDeleteOrder(order.id)}
            >
              Удалить заказ целиком
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default OrdersPage;