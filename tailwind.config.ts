import type { Config } from "tailwindcss";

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
				sans: ['Caros Regular', 'Work Sans', 'system-ui', 'sans-serif'],
				caros: ['Caros Regular', 'sans-serif'],
				'generic-sans': ['system-ui', 'sans-serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
					glow: 'hsl(var(--primary-glow))'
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
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				// Custom biomedicine colors
				bio: {
					purple: 'hsl(var(--bio-purple))',
					'purple-light': 'hsl(var(--bio-purple-light))',
					blue: 'hsl(var(--bio-blue))',
					'blue-light': 'hsl(var(--bio-blue-light))',
					pink: 'hsl(var(--bio-pink))',
					'pink-light': 'hsl(var(--bio-pink-light))',
					teal: 'hsl(var(--bio-teal))',
					'teal-light': 'hsl(var(--bio-teal-light))'
				},
				// Solution Mixtures Calculator colors
				solution1: 'hsl(var(--solution1))',
				solution2: 'hsl(var(--solution2))',
				final: 'hsl(var(--final))',
				powder: 'hsl(var(--powder))'
			},
			backgroundImage: {
				'gradient-primary': 'var(--gradient-primary)',
				'gradient-secondary': 'var(--gradient-secondary)',
				'gradient-card': 'var(--gradient-card)',
				'gradient-hero': 'var(--gradient-hero)'
			},
			boxShadow: {
				'glow': 'var(--shadow-glow)',
				'card': 'var(--shadow-card)',
				'soft': 'var(--shadow-soft)'
			},
			backdropBlur: {
				'glass': '20px'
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
				'slide-up': {
					from: {
						opacity: '0',
						transform: 'translateY(30px)'
					},
					to: {
						opacity: '1',
						transform: 'translateY(0)'
					}
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'slide-up': 'slide-up 0.8s ease-out forwards',
				'slide-up-delay-1': 'slide-up 0.8s ease-out 0.1s forwards',
				'slide-up-delay-2': 'slide-up 0.8s ease-out 0.2s forwards',
				'slide-up-delay-3': 'slide-up 0.8s ease-out 0.3s forwards',
				'slide-up-delay-4': 'slide-up 0.8s ease-out 0.4s forwards',
				'slide-up-delay-5': 'slide-up 0.8s ease-out 0.5s forwards',
				'slide-up-delay-6': 'slide-up 0.8s ease-out 0.6s forwards'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
