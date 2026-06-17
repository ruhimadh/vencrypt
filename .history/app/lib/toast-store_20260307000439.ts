import { toast } from 'sonner';

export const toastSuccess = (message: string) => {
    toast.success(message, {
        style: {
            background: '#16a34a',
            color: 'white',
            border: 'none',
        },
    });
};

export const toastError = (message: string) => {
    toast.error(message, {
        style: {
            background: '#dc2626',
            color: 'white',
            border: 'none',
        },
    });
};

export const toastInfo = (message: string) => {
    toast.info(message, {
        style: {
            background: 'black',
            color: 'white',
            border: '1px solid white',
        },
    });
};
