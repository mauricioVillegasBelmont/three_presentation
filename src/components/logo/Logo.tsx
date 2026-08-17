import logo from "assets/weyland-yutani-logo.svg";
export const Logo = () => {
	return (
		<div className="flex flex-col items-start gap-4">
			<img src={logo} alt="weyland-yutani logo" className="logo" />
			<div className="div">
				<p className="text-xs">[USER]: DEFAULT USER</p>
				<p className="text-xs">[LOGIN]: 2457-523-52</p>
				<p className="text-xs">[ACCESS]: ALLOWED</p>
			</div>
		</div>
	);
};
