export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
    id: string;
    message: string;
    type: ToastType;
}

type Listener = (toasts: ToastItem[]) => void;

let _toasts: ToastItem[] = [];
const _listeners = new Set<Listener>();

function _emit() {
    _listeners.forEach(fn => fn([..._toasts]));
}

function _add(message: string, type: ToastType) {
    const id = Math.random().toString(36).slice(2, 9);
    _toasts = [..._toasts, { id, message, type }];
    _emit();
    setTimeout(() => {
        _toasts = _toasts.filter(t => t.id !== id);
        _emit();
    }, 4000);
}

export function dismiss(id: string) {
    _toasts = _toasts.filter(t => t.id !== id);
    _emit();
}

function _toast(message: string, type: ToastType = 'info') {
    _add(message, type);
}
_toast.success = (message: string) => _add(message, 'success');
_toast.error   = (message: string) => _add(message, 'error');
_toast.info    = (message: string) => _add(message, 'info');

export const toast = _toast;

export function subscribeToasts(fn: Listener): () => void {
    _listeners.add(fn);
    fn([..._toasts]);
    return () => { _listeners.delete(fn); };
}
