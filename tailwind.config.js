export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forest: '#12371f',
        beige: '#efe3c1',
        leaf: {
          50: '#f1f8ed',
          100: '#dff0d6',
          500: '#3f9b47',
          600: '#2f7d37',
          700: '#26642e',
          900: '#15391c'
        },
        soil: '#7a5230',
        blossom: '#f1c6ba'
      },
      boxShadow: {
        soft: '0 20px 60px rgba(18, 71, 34, 0.14)'
      }
    }
  },
  plugins: []
};
