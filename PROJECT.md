# 🏪 Acme Shops - Hello World Marketplace

Welcome to **Acme Shops**, the leading marketplace for hello world applications! This TypeScript-powered website provides developers with a comprehensive catalog of hello world implementations across different programming languages and complexity levels.

![Marketplace Screenshot](./images/screenshot.png)

## ✨ Features

### 🛍️ **Marketplace Functionality**
- **Product Catalog**: Browse 6 diverse hello world applications
- **Smart Filtering**: Filter by difficulty level (Beginner, Intermediate, Advanced)
- **Interactive Demos**: View live code samples for each application
- **Shopping Cart**: Add items to cart with quantity management
- **Responsive Design**: Works perfectly on desktop and mobile devices

### 💻 **Sample Applications**
- **Classic Console Hello World** (TypeScript) - $9.99
- **Animated Rainbow Hello** (HTML/CSS/JS) - $24.99
- **REST API Hello Service** (Node.js) - $49.99
- **Interactive React Hello** (React/TypeScript) - $34.99
- **Machine Learning Hello** (Python) - $79.99
- **Mobile-First Hello App** (React Native) - $59.99

### 🎨 **Modern UI/UX**
- Beautiful gradient design with purple theme
- Smooth animations and hover effects
- Intuitive navigation and user flow
- Professional product cards with ratings and download stats
- Fully functional shopping cart sidebar

## 🚀 Getting Started

### Prerequisites
- Node.js 24 
- npm package manager

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:3000` to see the marketplace in action!

## 🛠️ Development Environment

### DevContainer Support
This project includes a complete DevContainer configuration for instant development environment setup:

- **Base Image**: TypeScript/Node.js 20 with Bullseye
- **Pre-installed Extensions**: TypeScript, Prettier, ESLint, Tailwind CSS
- **Auto-formatting**: Code formatting on save
- **Port Forwarding**: Development server accessible on port 3000

### Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run preview      # Preview production build locally
npm run lint         # Run TypeScript type checking
```

## 🏗️ Project Structure

```
├── .devcontainer/               # DevContainer configuration
│   └── devcontainer.json
├── src/
│   ├── components/              # React components
│   │   ├── Header.tsx           # Navigation header
│   │   ├── ProductCard.tsx      # Product display cards
│   │   ├── ProductCard.test.tsx # Product display cards tests
│   │   ├── ShoppingCart.tsx     # Cart sidebar
│   │   └── Footer.tsx           # Footer with links
│   ├── data/
│   │   └── apps.ts              # Sample application data
│   ├── test/                    # Application test setup
│   │   └── setup.ts             # Test setup
│   ├── types/     
│   │   └── index.ts             # TypeScript type definitions
│   ├── utils/     
│   │   └── analytics.ts         # User analytics tracking
│   │   └── analytics.test.ts    # User analytics tracking tests
│   ├── App.tsx                  # Main application component
│   ├── App.css                  # Application styles
│   └── main.tsx                 # Application entry point
├── public/                      # Static assets
├── index.html                   # HTML template
├── package.json                 # Project dependencies
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite build configuration
└── README.md                    # This file
```

## 🎯 Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 7 (latest stable version)
- **Styling**: Modern CSS with custom properties and flexbox/grid
- **State Management**: React hooks (useState)
- **Type Safety**: Full TypeScript coverage
- **Development**: Hot module replacement and fast refresh

## 🛡️ Security

This project follows security best practices:
- ✅ No known vulnerabilities in dependencies
- ✅ All dependencies are up-to-date with security patches
- ✅ TypeScript strict mode enabled for type safety
- ✅ Modern React patterns with hooks

### 🚨 Security Demo Version Available

A special version with **intentionally vulnerable dependencies** is available for security demonstrations. See `SECURITY-DEMO.md` for details.

**⚠️ WARNING:** The demo version contains known vulnerabilities and should ONLY be used for educational purposes.

## 🎨 Design Philosophy

**Acme Shops** embraces a modern, professional design approach:

- **Color Scheme**: Purple gradient theme for tech sophistication
- **Typography**: System fonts for optimal readability
- **Layout**: Grid-based responsive design
- **Interactions**: Smooth transitions and hover effects
- **Accessibility**: Semantic HTML and proper contrast ratios

## 🔮 Future Enhancements

Potential areas for expansion:
- User authentication and accounts
- Payment processing integration
- Search functionality
- User reviews and ratings
- Advanced filtering options
- Wishlist functionality
- Order history and tracking

## 📄 License

MIT License - feel free to use this project as a foundation for your own marketplace applications!

## 🤝 Contributing

We welcome contributions! Please feel free to submit issues and pull requests.

---

**Built with ❤️ by the Acme Shops team**

*The leading marketplace for hello world applications since 2024.*