import React, { useEffect, useRef } from "react";
import type { PageProps } from "gallery/types/types";

const Page: React.FC<PageProps> = ({ children, pageSpan = 1, ...props }) => {
	const pageRef = useRef<HTMLDivElement>(null);

	// Set the CSS variable for page span
	useEffect(() => {
		if (pageRef.current && pageSpan > 1) {
			pageRef.current.style.setProperty(
				"--width-multiplier",
				pageSpan.toString()
			);
		}
	}, [pageSpan]);

	return (
		<div ref={pageRef} className="page" data-page-span={pageSpan} {...props}>
			{children}
		</div>
	);
};
Page.displayName = "Page";

export { Page };
