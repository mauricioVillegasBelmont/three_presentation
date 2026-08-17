import { useProgress } from "@react-three/drei";

export const LoadingModelsScreen = () => {
	const { progress, errors, total, loaded } = useProgress();

	if (errors.length) {
		return (
			<div className="w-screen h-screen flex justify-center items-center text-white bg-gray-950 z-1001">
				<div>
					<p>Something went wrong...</p>
					<ol className="list-decimal">
						{errors.map((error: string, index: number) => (
							<li key={index} className="text-xs">
								{error}
							</li>
						))}
					</ol>
				</div>
			</div>
		);
	}

	return (
		<div className="w-screen h-screen flex flex-col justify-center items-center text-white bg-gray-950 z-1001">
			<p className="text-3xl font-bold">{progress.toFixed(1)}%</p>
			<div className="w-64 h-2 bg-gray-800 rounded mt-4 overflow-hidden">
				<div
					className="h-full bg-white rounded transition-all duration-300"
					style={{ width: `${progress}%` }}
				/>
			</div>
			<p>
				Cargados {loaded} de {total}
			</p>
		</div>
	);
};
