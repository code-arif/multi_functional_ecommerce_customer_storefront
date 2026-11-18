import Swal from 'sweetalert2';

/**
 * Common SweetAlert confirmation helper
 */
export const confirmAlert = async ({
  title = 'Are you sure?',
  text = "You won't be able to revert this!",
  confirmText = 'Yes, delete it!',
  cancelText = 'Cancel',
  icon = 'warning' as const,
}: {
  title?: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  icon?: 'warning' | 'info' | 'question' | 'error' | 'success';
}) => {
  return Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor: '#d8373e',
    cancelButtonColor: '#6c757d',
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel: true,
  });
};

/**
 * Common SweetAlert notification / toast helper
 */
export const notifyAlert = ({
  title,
  text,
  icon = 'success' as const,
  timer = 2000,
}: {
  title: string;
  text?: string;
  icon?: 'success' | 'error' | 'warning' | 'info';
  timer?: number;
}) => {
  return Swal.fire({
    title,
    text,
    icon,
    timer,
    showConfirmButton: false,
  });
};

export { Swal };
export default Swal;
