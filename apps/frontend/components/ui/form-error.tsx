import "@/scss/components/ui/form-error.scss";

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <p className="form_error" role="alert">
      {message}
    </p>
  );
}
