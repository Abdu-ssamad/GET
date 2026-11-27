export function getErrorMessage(error) {
  const data = error?.response?.data;

  // Validation errors: { message, errors: { field: ["..."] } }
  if (data?.errors) {
    const firstFieldErrors = Object.values(data.errors)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
      return firstFieldErrors[0];
    }
  }

  if (data?.message) {
    return data.message;
  }

  return 'Une erreur est survenue. Veuillez réessayer.';
}
