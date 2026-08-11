import { useProgress } from "@react-three/drei";

export const LoadingScreen = () => {
	const { progress, errors } = useProgress();

	if (errors.length) {
		return (
			<>
				<div className="w-screen h-screen flex justify-center items-center text-white z-1000">
					<p>Something went wrong...</p>
					<ol className="decimal">
						{errors.map((error: string, index: number) => (
							<li key={index} className="text-xs">
								{error}
							</li>
						))}
					</ol>
				</div>
			</>
		);
	}

	return (
		<>
			<div className="w-screen h-screen flex justify-center items-center text-white">
				<p>{progress.toFixed(1)}%</p>
			</div>
		</>
	);
};
