import { useState, useEffect } from "react";
import { loadFromStorage, saveToStorage } from "./services/storage";
import mockData from "./data/mockData.json";
import Header from "./components/Header";
import Notification from "./components/Notification";
import CatalogPage from "./pages/CatalogPage";
import LoginPage from "./pages/LoginPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import OrdersPage from "./pages/OrdersPage";

const STORAGE_KEY = "vektor-shop-state";
const ACTIVE_VARIANT = "variantB";

function App() {
  const variant = mockData[ACTIVE_VARIANT];

  const initial = loadFromStorage(STORAGE_KEY, {
    user: null,
    products: variant.products,
    orders: variant.orders,
  });

  const [screen, setScreen] = useState("catalog");
  const [prevScreen, setPrevScreen] = useState("catalog");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [user, setUser] = useState(initial.user);
  const [products, setProducts] = useState(initial.products);
  const [orders, setOrders] = useState(initial.orders);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEY, { user, products, orders });
  }, [user, products, orders]);

  useEffect(() => {
    const titles = {
      catalog: `${variant.companyName} — ${variant.catalogTitle}`,
      login: `${variant.companyName} — Вход`,
      detail: `${variant.companyName} — Карточка товара`,
      orders: `${variant.companyName} — Управление заказами`,
    };
    document.title = titles[screen] || variant.companyName;
  }, [screen, variant.companyName, variant.catalogTitle]);

  const navigateTo = (next) => {
    setPrevScreen(screen);
    setScreen(next);
  };

  const handleConfirmOrder = (draftItems) => {
    if (!draftItems.length) {
      return;
    }

    const nextOrderId =
      orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1;

    const newOrder = {
      id: nextOrderId,
      user_id: user ? user.id : null,
      client_full_name: user ? user.full_name : "Гость",
      order_date: new Date().toISOString().slice(0, 10),
      items: draftItems.map((it, i) => ({ id: Date.now() + i, ...it })),
    };

    const updatedProducts = products.map((product) => {
      const items = draftItems.filter((it) => it.product_id === product.id);
      if (items.length === 0) {
        return product;
      }
      return {
        ...product,
        variants: product.variants.map((v) => {
          const match = items.find((it) => it.variant_id === v.id);
          if (!match) {
            return v;
          }
          return { ...v, quantity: v.quantity - match.quantity };
        }),
      };
    });

    setOrders([newOrder, ...orders]);
    setProducts(updatedProducts);
    setNotice({
      type: "info",
      title: "Заказ оформлен",
      message: `Заказ №${newOrder.id} успешно сохранён.`,
    });
    setScreen("catalog");
  };

  return (
    <div>
      <Header
        user={user}
        onNavigate={navigateTo}
        onLogout={() => {
          setUser(null);
          setScreen("catalog");
        }}
      />

      <div className="container">
        {notice && (
          <Notification notice={notice} onClose={() => setNotice(null)} />
        )}
      </div>

      {screen === "catalog" && (
        <CatalogPage
          products={products}
          orders={orders}
          categories={variant.categories}
          user={user}
          onSelect={(id) => {
            setSelectedProductId(id);
            navigateTo("detail");
          }}
        />
      )}

      {screen === "login" && (
        <LoginPage
          users={variant.users}
          onLogin={(u) => {
            setUser(u);
            setScreen("catalog");
          }}
          onBack={() => setScreen(prevScreen)}
        />
      )}

      {screen === "detail" && (
        <ProductDetailPage
          product={products.find((p) => p.id === selectedProductId)}
          orders={orders}
          categories={variant.categories}
          user={user}
          onBack={() => setScreen(prevScreen)}
          onConfirmOrder={handleConfirmOrder}
        />
      )}

      {screen === "orders" && (
        <OrdersPage
          orders={orders}
          products={products}
          user={user}
          onUpdateOrders={setOrders}
          onUpdateProducts={setProducts}
          onBack={() => setScreen("catalog")}
        />
      )}
    </div>
  );
}

export default App;