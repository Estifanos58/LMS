"use client";

import { ToastContainer } from "react-toastify";
import { useDarkMode } from "./ThemeToggle";

const ThemeToastContainer = () => {
  const isDark = useDarkMode();

  return (
    <ToastContainer
      position="bottom-left"
      theme={isDark ? "dark" : "light"}
      autoClose={3200}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnHover
    />
  );
};

export default ThemeToastContainer;
