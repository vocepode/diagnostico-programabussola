import * as React from "react";
import clsx from "clsx";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return (
    <input
      className={clsx(
        "h-10 w-full rounded-md bg-white px-3 text-sm",
        "ring-1 ring-neutral-200 placeholder:text-neutral-400",
        "focus:outline-none focus:ring-2 focus:ring-neutral-900/20",
        className,
      )}
      {...props}
    />
  );
}

