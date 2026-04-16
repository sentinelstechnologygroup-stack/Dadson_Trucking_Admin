// src/api/platformClient.js
export const platformClient = {
  auth: {
    async me() {
      return null;
    },
    login() {
      throw new Error("Auth backend not connected yet.");
    },
    logout() {
      return Promise.resolve();
    },
    redirectToLogin() {
      window.location.assign("/login");
    },
  },
};