import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '../providers/themeProviders';

const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();

    const themes = [
        { value: 'light' as const, icon: Sun, label: 'Light' },
        { value: 'dark' as const, icon: Moon, label: 'Dark' },
        { value: 'system' as const, icon: Monitor, label: 'System' },
    ];

    return (
        <div className="flex items-center gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            {themes.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    onClick={() => {
                        console.log('Setting theme to:', value); // Debug
                        setTheme(value);
                    }}
                    className={`
            flex items-center gap-2 px-2 py-2 rounded-md transition-all duration-200
            ${theme === value
                            ? 'bg-blue-500 text-white shadow-sm'
                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }
          `}
                    aria-label={`Switch to ${label} theme`}
                >
                    <Icon size={18} />
                    <span className="text-sm font-medium hidden sm:inline">{label}</span>
                </button>
            ))}
        </div>
    );
};

export default ThemeToggle;