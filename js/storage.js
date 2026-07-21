/* ============================================
   storage.js
   Capa de acceso a datos. TODO lo que toca
   localStorage pasa por aquí — el día que esto
   se conecte a un backend real, solo hay que
   reescribir estas funciones sin tocar auth.js
   ni las páginas.
   ============================================ */

const DB_KEYS = {
  USERS: "enfermeria_users",
  SESSION: "enfermeria_session",
};

const Storage = {
  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.error(`Error leyendo ${key}:`, err);
      return fallback;
    }
  },

  _write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Error guardando ${key}:`, err);
      return false;
    }
  },

  // ---- Usuarios (EN01) ----
  getUsers() {
    return this._read(DB_KEYS.USERS, []);
  },

  saveUsers(users) {
    return this._write(DB_KEYS.USERS, users);
  },

  findUserByEmail(email) {
    const normalized = email.trim().toLowerCase();
    return this.getUsers().find((u) => u.correo.toLowerCase() === normalized) || null;
  },

  addUser(user) {
    const users = this.getUsers();
    users.push(user);
    return this.saveUsers(users);
  },

  // ---- Sesión activa ----
  setSession(userId) {
    return this._write(DB_KEYS.SESSION, { userId, iniciada: Date.now() });
  },

  getSession() {
    return this._read(DB_KEYS.SESSION, null);
  },

  clearSession() {
    localStorage.removeItem(DB_KEYS.SESSION);
  },

  getCurrentUser() {
    const session = this.getSession();
    if (!session) return null;
    return this.getUsers().find((u) => u.id === session.userId) || null;
  },
};
