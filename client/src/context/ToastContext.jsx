import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleAlert, X } from "lucide-react";

const ToastContext = createContext(null);
let nextId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const dismiss = useCallback((id) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const notify = useCallback((message, type = "success") => {
    const id = ++nextId;
    setToasts((items) => [...items, { id, message, type }]);
    window.setTimeout(() => dismiss(id), 4200);
  }, [dismiss]);
  return <ToastContext.Provider value={notify}>
    {children}
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      <AnimatePresence>{toasts.map((toast) => <motion.div key={toast.id} initial={{ opacity: 0, y: 14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} className="toast-card">
        <span className={`toast-icon ${toast.type}`}>{toast.type === "success" ? <Check size={16} /> : <CircleAlert size={16} />}</span>
        <p>{toast.message}</p><button aria-label="Dismiss notification" onClick={() => dismiss(toast.id)}><X size={15} /></button>
      </motion.div>)}</AnimatePresence>
    </div>
  </ToastContext.Provider>;
}

export const useToast = () => useContext(ToastContext);
