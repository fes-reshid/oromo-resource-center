import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				arabic: ['Amiri', 'Traditional Arabic', 'serif'],
				marcellus: ['Marcellus', 'serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				'warm-green': 'hsl(var(--warm-green))',
				'warm-green-light': 'hsl(var(--warm-green-light))',
				'earth-brown': 'hsl(var(--earth-brown))',
				'sand-beige': 'hsl(var(--sand-beige))',
				'deep-forest': 'hsl(var(--deep-forest))',
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				pop: {
					'0%': { transform: 'scale(0.6)', opacity: '0' },
					'70%': { transform: 'scale(1.08)', opacity: '1' },
					'100%': { transform: 'scale(1)' }
				},
				shake: {
					'0%, 100%': { transform: 'translateX(0)' },
					'20%, 60%': { transform: 'translateX(-6px)' },
					'40%, 80%': { transform: 'translateX(6px)' }
				},
				'confetti-fall': {
					'0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
					'100%': { transform: 'translateY(90vh) rotate(540deg)', opacity: '0' }
				},
				'float-up': {
					'0%': { transform: 'translateY(0)', opacity: '1' },
					'100%': { transform: 'translateY(-40px)', opacity: '0' }
				},
				'soft-bounce': {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-6px)' }
				},
				sway: {
					'0%, 100%': { transform: 'rotate(-4deg)' },
					'50%': { transform: 'rotate(4deg)' }
				},
				twinkle: {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.25' }
				},
				drip: {
					'0%': { transform: 'translateY(-10px)', opacity: '0' },
					'25%, 70%': { opacity: '1' },
					'100%': { transform: 'translateY(16px)', opacity: '0' }
				},
				pour: { to: { strokeDashoffset: '-28' } },
				ripple: {
					'0%': { transform: 'scale(0.3)', opacity: '0.9' },
					'100%': { transform: 'scale(1)', opacity: '0' }
				},
				rinse: {
					'0%': { transform: 'translateY(-3rem)', opacity: '0' },
					'20%, 70%': { opacity: '0.95' },
					'100%': { transform: 'translateY(34rem)', opacity: '0' }
				},
				nearer: { to: { transform: 'scale(1.06)' } },
				'letter-drift': {
					'0%, 100%': { transform: 'translateY(0)', opacity: '0.12' },
					'50%': { transform: 'translateY(-14px)', opacity: '0.22' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				pop: 'pop 0.35s ease-out',
				shake: 'shake 0.4s ease-in-out',
				'confetti-fall': 'confetti-fall 1.6s ease-in forwards',
				'float-up': 'float-up 1s ease-out forwards',
				'soft-bounce': 'soft-bounce 1.6s ease-in-out infinite',
				'letter-drift': 'letter-drift 7s ease-in-out infinite',
				sway: 'sway 5s ease-in-out infinite',
				twinkle: 'twinkle 3s ease-in-out infinite',
				drip: 'drip 1.8s ease-in infinite',
				pour: 'pour 0.5s linear infinite',
				ripple: 'ripple 4s ease-out infinite',
				rinse: 'rinse 1.1s ease-in both',
				nearer: 'nearer 12s ease-out forwards'
			}
		}
	},
	plugins: [
		require("tailwindcss-animate"),
		plugin(({ addVariant }) => addVariant("short", "@media (max-height: 480px)")), // a phone held sideways
	],
} satisfies Config;
