import "./button.css";

const Button = ({
  children,
  type = "button",
  onClick,
  variant,
  style = {},
  disabled = false,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn btn-${variant} ${disabled ? "btn-disabled" : ""}`}
      style={style}
    >
      {children}
    </button>
  );
};

export default Button;
