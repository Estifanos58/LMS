"use client";

import { useEffect } from "react";

const ExtensionErrorGuard = () => {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (
        typeof event.filename === "string" &&
        event.filename.startsWith("chrome-extension://")
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const stack =
        event.reason && typeof event.reason.stack === "string"
          ? event.reason.stack
          : "";
      if (stack.includes("chrome-extension://")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    window.addEventListener("error", handleError, true);
    window.addEventListener("unhandledrejection", handleRejection, true);

    return () => {
      window.removeEventListener("error", handleError, true);
      window.removeEventListener("unhandledrejection", handleRejection, true);
    };
  }, []);

  return null;
};

export default ExtensionErrorGuard;
