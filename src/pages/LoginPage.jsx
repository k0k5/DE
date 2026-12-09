import { useState } from "react";

function LoginPage({ users, onLogin, onBack }) {
  const [login, setLogin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!login.trim()) {
      setError("Введите логин.");
      return;
    }
    const found = users.find((u) => u.login === login.trim());
    if (!found) {
      setError(`Пользователь «${login}» не найден.`);
      return;
    }
    setError("");
    onLogin(found);
  };

  return (
    <div className="container">
      <div className="panel login-box">
        <div className="page-bar">
          <h1>Авторизация</h1>
          <button type="button" className="btn" onClick={onBack}>
            ← Назад
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="login-input">
            <strong>Логин пользователя:</strong>
          </label>
          <input
            id="login-input"
            className="input"
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="Например: client1, manager1, admin1"
          />
          {error && <p className="field-hint">{error}</p>}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 12 }}
          >
            Войти
          </button>
        </form>
        <div className="hint-logins">
          <span className="field-hint">Доступные логины:</span>
          <span className="field-hint">
            client1, client2, manager1, admin1
          </span>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;