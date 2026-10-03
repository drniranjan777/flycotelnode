import { Button } from "react-bootstrap";

function CommonButton({
  children,
  extraClassName = "",
  loading,
  variant = "none",
  ref,
  ...rest
}) {
  return (
    <Button
      ref={ref}
      disabled={loading}
      className={`${extraClassName}`}
      variant={variant}
      {...rest}
    >
      {children}
    </Button>
  );
}
export default CommonButton;
