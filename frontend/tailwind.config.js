/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAFAF8",
        ink: "#15171C",
        muted: "#6B7075",
        line: "#E7E3D9",
        panel: "#1B1D22",
        amber: {
          DEFAULT: "#FF9500",
          soft: "#FFE3B8",
        },
        action: {
          DEFAULT: "#3452E1",
          hover: "#2A41C4",
        },
        success: "#159B6B",
        danger: "#E1483F",
      },
      fontFamily: {
        display: ["Manrope", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      borderRadius: {
        card: "14px",
      },
    },
  },
  plugins: [],
};
