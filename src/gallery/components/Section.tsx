import React, { useEffect, useRef, Children, cloneElement } from "react";
import type { ComponentType } from "react";
import { useGalleryStore } from "src/gallery/store/store";
import type { SectionProps } from "gallery/types/types";
import { NavButton } from "gallery/components/nav/navButton";
import { Tooltip as GalleryTooltip } from "gallery/components/tooltip/tooltip";

const Section: React.FC<SectionProps> = ({
	index,
	children,
	title = "",
	...props
}) => {
	const registerSection = useGalleryStore((state) => state.registerSection);
	const currentSection = useGalleryStore((state) => state.currentSection);
	const currentPage = useGalleryStore((state) => state.currentPage);
	const goToPage = useGalleryStore((state) => state.goToPage);
	const sectionRef = useRef<HTMLDivElement>(null);

	// Count the number of Page components
	const pageCount = Children.toArray(children).filter(
		(child) =>
			React.isValidElement(child) &&
			((child.type as ComponentType).displayName === "Page" ||
				(child.props as { className?: string }).className?.includes("page")),
	).length;

	useEffect(() => {
		// Register this section with the provider
		registerSection(index, pageCount);
	}, [index, pageCount, registerSection]);

	// Determine CSS classes based on current section
	const getSectionClasses = () => {
		let classes = "section-row ";
		if (index < currentSection) {
			classes += "section-past ";
		} else if (index > currentSection) {
			classes += "section-future ";
		} else {
			classes += "section-current ";
		}
		classes += `section-${index} `;
		return classes;
	};

	// Process children to add proper page classes and handlers
	const processedChildren = Children.map(children, (child, pageIndex) => {
		if (React.isValidElement(child)) {
			// Check if this child is a Page component or has page class
			const childProps = child.props as { className?: string };
			const childType = child.type as ComponentType;
			const isPage =
				childType.name === "Page" || childProps.className?.includes("page");

			if (isPage) {
				// Determine page state classes
				let pageClasses = "page ";
				if (pageIndex < (currentPage[index] || 0)) {
					pageClasses += "page-past ";
				} else if (pageIndex > (currentPage[index] || 0)) {
					pageClasses += "page-future ";
				} else {
					pageClasses += "page-current ";
				}

				// Add the page classes to the existing className
				const newClassName = `${pageClasses} ${childProps.className || ""}`;

				return cloneElement(child, {
					className: newClassName.trim(),
					onClick: () => goToPage(index, pageIndex),
					"data-index": pageIndex,
				} as React.HTMLAttributes<HTMLElement>);
			}
		}
		return child;
	});

	const pageNavHandler = (nav: number) => {
		goToPage(index, nav);
	};

	return (
		<section
			ref={sectionRef}
			className={getSectionClasses()}
			data-title={title}
			{...props}
		>
			<div
				className="section-row__wrapper"
				style={
					{
						["--tw-translate-x" as string]: `calc(-100vw * ${
							currentPage[index] || 0
						} )`,
					} as React.CSSProperties
				}
			>
				{processedChildren}
			</div>
			<div className="nav__pages">
				{Array.from({ length: pageCount }).map((_, i) => (
					<GalleryTooltip
						key={i}
						message={`Page ${i + 1}`}
						className="dark"
						placement="top"
					>
						<NavButton
							key={i}
							onClick={() => pageNavHandler(i)}
							disabled={currentPage[index] === i}
						>
							{i + 1}
						</NavButton>
					</GalleryTooltip>
				))}
			</div>
		</section>
	);
};
Section.displayName = "Section";
export { Section };
