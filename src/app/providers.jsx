"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { Toaster } from "@/components/ui/sonner";
import store from "@/redux/store";

export default function Providers({ children }) {
  useEffect(() => {
    persistStore(store);
  }, []);

  return (
    <Provider store={store}>
      {children}
      <Toaster />
    </Provider>
  );
}
