import React from "react";
import { Gallery, Section, Page } from "gallery/index";

const GalleryDemo: React.FC = () => {
	return (
		<Gallery>
			<Section index={0} title="test Section 1">
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 1 - Page 1</h2>
					</div>
				</Page>
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 1 - Page 2</h2>
					</div>
				</Page>
			</Section>

			<Section index={1} title="test Section 2">
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 2 - Page 1</h2>
					</div>
				</Page>
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 2 - Page 2</h2>
					</div>
				</Page>
			</Section>

			<Section index={2} title="test Section 3">
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 3 - Page 1</h2>
					</div>
				</Page>
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 3 - Page 2</h2>
					</div>
				</Page>
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 3 - Page 3</h2>
					</div>
				</Page>
			</Section>

			<Section index={3} title="test Section 4">
				<Page>
					<div className="h-full w-full flex items-center justify-center">
						<h2 className="text-3xl font-bold">Section 4 - Page 1</h2>
					</div>
				</Page>
			</Section>
		</Gallery>
	);
};

export default GalleryDemo;
