const BackgroundPaths = () => {
    return (
        <div className="absolute inset-0 bg-light-bg-primary/80 dark:bg-dark-bg-primary/80  -z-10 overflow-hidden">
            <svg
                className="absolute w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <linearGradient id="grid-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.1" />
                        <stop offset="100%" stopColor="rgb(147, 51, 234)" stopOpacity="0.1" />
                    </linearGradient>
                </defs>

                {/* Animated grid lines */}
                <g stroke="url(#grid-gradient)" strokeWidth="1" fill="none">
                    {[...Array(20)].map((_, i) => (
                        <g key={i}>
                            <path
                                d={`M ${i * 100} 0 L ${i * 100} 2000`}
                                className="animate-pulse"
                                style={{ animationDelay: `${i * 0.1}s` }}
                            />
                            <path
                                d={`M 0 ${i * 100} L 2000 ${i * 100}`}
                                className="animate-pulse"
                                style={{ animationDelay: `${i * 0.1}s` }}
                            />
                        </g>
                    ))}
                </g>

                {/* Floating orbs */}
                <circle
                    cx="20%"
                    cy="30%"
                    r="300"
                    fill="rgb(59, 130, 246)"
                    opacity="0.05"
                    className="animate-blob"
                />
                <circle
                    cx="80%"
                    cy="70%"
                    r="250"
                    fill="rgb(147, 51, 234)"
                    opacity="0.05"
                    className="animate-blob animation-delay-2000"
                />
            </svg>
        </div>
    );
};

export default BackgroundPaths;