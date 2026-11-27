export type ToastType = "success" | "error" | "loading";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

type ToastListener = (toasts: ToastItem[]) => void;

class ToastStore {
  private items: ToastItem[] = [];
  private listeners = new Set<ToastListener>();

  subscribe(listener: ToastListener) {
    this.listeners.add(listener);
    listener(this.items);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    for (const listener of this.listeners) {
      listener([...this.items]);
    }
  }

  private push(type: ToastType, message: string) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    this.items = [...this.items, { id, type, message }];
    this.emit();

    if (type !== "loading") {
      setTimeout(() => this.dismiss(id), 3500);
    }
    return id;
  }

  dismiss(id: string) {
    this.items = this.items.filter((item) => item.id !== id);
    this.emit();
  }

  success(message: string) {
    return this.push("success", message);
  }

  error(message: string) {
    return this.push("error", message);
  }

  loading(message: string) {
    return this.push("loading", message);
  }
}

export const toast = new ToastStore();