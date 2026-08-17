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
			styles: "/src/styles",
			config: "/src/config",
			gallery: "/src/gallery",
			components: "/src/components",
			threeViewer: "/src/threeViewer",
		},
	},
	server: {
		warmup: {
			clientFiles: [
				"./src/main.tsx",
				"./src/App.tsx",
				"./src/Scene3dDemo.tsx",
				"./src/threeViewer/**/*.ts",
				"./src/threeViewer/**/*.tsx",
			],
		},
	},
	optimizeDeps: {
		include: [
			"three",
			"three-stdlib",
			"@react-three/fiber",
			"@react-three/drei",
			"zustand",
			"zustand/middleware",
			"react",
			"react-dom",
			"react-dom/client",
		],
		exclude: [
			// Excluye archivos .back del pre-bundling
			// "/\.back\./",
			// "/\/\.back\//",
		],
	},
	build: {
		rollupOptions: {
			external: [
				/\/\.back\//, // Excludes anything inside a .back folder
				/\.back\./, // Excludes files with .back in the name
			],
			output: {
				manualChunks: {
					three: ["three", "three-stdlib"],
					r3f: ["@react-three/fiber", "@react-three/drei"],
				},
			},
		},
		commonjsOptions: {
			exclude: [/\.back\./, /\/\.back\//],
		},
	},
});
