import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [
		tailwindcss(),
		react({
			babel: {
				plugins: [["babel-plugin-react-compiler"]],
			},
		}),
	],
	resolve: {
		alias: {
			src: "/src",
			assets: "/src/assets",
			config: "/src/config",
			gallery: "/src/gallery",
			components: "/src/components",
			threeViewer: "/src/threeViewer",
		},
	},
});
