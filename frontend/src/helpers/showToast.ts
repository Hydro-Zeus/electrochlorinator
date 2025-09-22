import Swal from 'sweetalert2';

/**
 * Show a success alert using SweetAlert2
 * @param title - The alert title
 * @param text - The alert description
 */
export const showSuccessToast = (title: string = 'Success!', text: string = 'Operation successful.') => {
  Swal.fire({
    icon: 'success',
    title,
    text,
    customClass: {
      confirmButton: 'btn btn-success',
    },
    buttonsStyling: false,
    showCloseButton: true,
  });
};

/**
 * Show an error alert using SweetAlert2
 * @param title - The alert title
 * @param text - The alert description
 */
export const showErrorToast = (title: string = 'Error!', text: string = 'Something went wrong.') => {
  Swal.fire({
    icon: 'error',
    title,
    text,
    customClass: {
      confirmButton: 'btn btn-danger',
    },
    buttonsStyling: false,
    showCloseButton: true,
  });
};

/**
 * Generic toast for success, error, warning, etc.
 */
export const showToast = ({
  type = 'success',
  title,
  text,
}: {
  type?: 'success' | 'error' | 'warning' | 'info' | 'question';
  title: string;
  text: string;
}) => {
  Swal.fire({
    icon: type,
    title,
    text,
    customClass: {
      confirmButton: `btn btn-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'primary'}`,
    },
    buttonsStyling: false,
    showCloseButton: true,
  });
};
