import React, { Children, cloneElement } from "react";
import { usePopperTooltip } from "react-popper-tooltip";
// import "react-popper-tooltip/dist/styles.css";
import "./tooltip.tw.css";

interface TooltipProps {
	message: string;
	children: React.ReactNode;
	className?: "light" | "dark";
	style?: React.CSSProperties;
	placement?:
		| "auto"
		| "auto-start"
		| "auto-end"
		| "top"
		| "top-start"
		| "top-end"
		| "bottom"
		| "bottom-start"
		| "bottom-end"
		| "right"
		| "right-start"
		| "right-end"
		| "left"
		| "left-start"
		| "left-end";
}

export const Tooltip: React.FC<TooltipProps> = (tooltipProps) => {
	const { message, className, placement = 'auto', style="", children } = tooltipProps;

  const {
		getArrowProps,
		getTooltipProps,
		setTooltipRef,
		setTriggerRef,
		visible,
	} = usePopperTooltip({
		placement,
	});
  const processedChildren = Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return cloneElement(child, {
        ref: setTriggerRef,
      } as React.HTMLAttributes<HTMLElement>);
    }
    return child;
  });
	return (
		<div className="group relative flex max-w-max flex-col items-center justify-center">
			{processedChildren}
			{visible && (
				<div
					ref={setTooltipRef}
					{...getTooltipProps({
						style: style as React.CSSProperties,
						className: `tooltip-container ${className || ""}`,
					})}>
					<div {...getArrowProps({ className: "tooltip-arrow" })} />
					{message}
				</div>
			)}
		</div>
	);
}