import React, { useReducer, useEffect, useState, useCallback } from "react";
import { galleryReducer } from "gallery/context/reducer";
import GalleryContext, { initGalleryState } from "gallery/context/context";

interface GalleryProviderProps {
	children: React.ReactNode;
	animationDuration?: number;
}

export const GalleryProvider: React.FC<GalleryProviderProps> = ({
	children,
	animationDuration = 500,
}) => {
	const [state, dispatch] = useReducer(galleryReducer, initGalleryState);

	const [registeredSections, setRegisteredSections] = useState<
		Map<number, number>
	>(new Map());

	const handleAnimation = useCallback(() => {
		dispatch({ type: "START_ANIMATION" });

		setTimeout(() => {
			dispatch({ type: "END_ANIMATION" });
		}, animationDuration);
	}, [animationDuration]);

	useEffect(() => {
		// Handle section changes and trigger animations
		if (state.swipeDirection) {
			handleAnimation();
		}
	}, [state.swipeDirection, handleAnimation]);

	const goToSection = (index: number) => {
		const { isAnimating, currentSection, totalSections } = state;
		if (isAnimating || index < 0 || index >= totalSections) return;
		dispatch({
			type: "SET_CURRENT_SECTION",
			payload: {
				index,
				direction: index > currentSection ? "down" : "up",
			},
		});
	};

	const goToPage = (sectionIndex: number, pageIndex: number) => {
		// console.log({ sectionIndex, pageIndex });
		const { isAnimating, currentPage, totalSections, totalPagesPerSection } =
			state;
		if (
			isAnimating ||
			sectionIndex < 0 ||
			sectionIndex >= totalSections ||
			pageIndex < 0 ||
			pageIndex >= (totalPagesPerSection[sectionIndex] || 0)
		)
			return;
		dispatch({
			type: "SET_CURRENT_PAGE",
			payload: {
				sectionIndex,
				pageIndex,
				direction: pageIndex > currentPage[sectionIndex] ? "right" : "left",
			},
		});
	};

	const handleSwipe = (direction: "up" | "down" | "left" | "right") => {
		const {
			isAnimating,
			currentSection,
			currentPage,
			totalSections,
			totalPagesPerSection,
		} = state;
		if (isAnimating) return;
		dispatch({ type: "SET_SWIPE_DIRECTION", payload: { direction } });

		switch (direction) {
			case "down":
				if (currentSection < totalSections - 1) {
					goToSection(currentSection + 1);
				}
				break;
			case "up":
				if (currentSection > 0) {
					goToSection(currentSection - 1);
				}
				break;
			case "right":
				{
					const maxPageIndex = totalPagesPerSection[currentSection] - 1;
					// console.log(
					// 	currentSection,
					// 	currentPage[currentSection],
					// 	maxPageIndex,
					// 	totalPagesPerSection
					// );
					if (currentPage[currentSection] < maxPageIndex) {
						goToPage(currentSection, currentPage[currentSection] + 1);
					}
				}
				break;
			case "left":
				if (currentPage[currentSection] > 0) {
					goToPage(currentSection, currentPage[currentSection] - 1);
				}
				break;
		}
	};

	const registerSection = (sectionIndex: number, pageCount: number) => {
		if (!registeredSections.has(sectionIndex)) {
			setRegisteredSections(
				(prev) => new Map(prev.set(sectionIndex, pageCount))
			);
			dispatch({
				type: "REGISTER_SECTION",
				payload: { sectionIndex, pageCount },
			});
		}
	};

	return (
		<GalleryContext.Provider
			value={{
				state,
				goToSection,
				goToPage,
				handleSwipe,
				registerSection,
			}}>
			{children}
		</GalleryContext.Provider>
	);
};
