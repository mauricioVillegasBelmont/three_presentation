import React from "react";
import "gallery/components/nav/navButton.css";

export interface ButtonProps {
	children: React.ReactNode;
	onClick: () => void;
	type?: "button" | "submit" | "reset";
	className?: string;
	disabled?: boolean;
}

const NavButton: React.FC<ButtonProps> = ({
	children,
	onClick,
	type = "button",
	className = "",
	disabled = false,
	...props
}) => {
	return (
		<button
			type={type}
			onClick={onClick}
			className={`
       gallery__nav---button
        ${className}
      `}
			disabled={disabled}
			{...props}>
			{children}
		</button>
	);
};

export { NavButton };
