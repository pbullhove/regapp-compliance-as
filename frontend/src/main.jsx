// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Layout from "./Layout.jsx";
import TransferOwnership from "./pages/TransferOwnership.jsx";
import Home from "./pages/Home.jsx";
import Scan from "./pages/Scan.jsx";
import MyItems from "./pages/MyItems.jsx";
import Login from "./pages/Login.jsx";
import RegiserUser from "./pages/RegisterUser.jsx";
import "./index.css";
import RegisterNewItem from "./pages/RegisterNewItem.jsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "scan", element: <Scan /> },
      { path: "my-items", element: <MyItems /> },
      { path: "register-item", element: <RegisterNewItem /> },
      { path: "transfer-ownership", element: <TransferOwnership /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <RegiserUser /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>
);

// Behold SW
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => { });
  });
}
