const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 select-none";

const VARIANTS = {
  primary: "bg-rose text-white hover:bg-rose-dark",
  dark: "bg-ink text-white hover:bg-black",
  outline: "text-rose ring-1 ring-inset ring-rose hover:bg-rose hover:text-white",
  quiet: "bg-tile text-ink hover:bg-[#e8e8ed]",
  danger: "text-[#b3261e] ring-1 ring-inset ring-[#e3b4b0] hover:bg-[#fbeceb]",
  link: "text-rose hover:underline underline-offset-4 rounded-md",
};

const SIZES = {
  sm: "min-h-9 px-4 text-[15px]",
  md: "min-h-11 px-5 text-[17px]",
  lg: "min-h-12 px-7 text-[18px]",
};

export function buttonClass({ variant = "primary", size = "md", className = "" } = {}) {
  const sizing = variant === "link" ? "text-[17px] px-1 min-h-11" : SIZES[size];
  return `${BASE} ${VARIANTS[variant]} ${sizing} ${className}`;
}

export function Button({ variant, size, className, type = "button", ...props }) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}
