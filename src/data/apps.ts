import { HelloWorldApp } from "../types";

export const helloWorldApps: HelloWorldApp[] = [
  {
    id: "1",
    name: "Classic Console Hello World",
    description:
      "The timeless console-based hello world application. Perfect for beginners learning programming fundamentals.",
    price: 9.99,
    language: "TypeScript",
    difficulty: "Beginner",
    image: "🖥️",
    demoCode: `console.log('Hello, World!');`,
    features: [
      "Console output",
      "Simple syntax",
      "Cross-platform",
      "Instant execution",
    ],
    downloads: 15420,
    rating: 4.8,
  },
  {
    id: "2",
    name: "Animated Rainbow Hello",
    description:
      "A colorful, animated hello world that cycles through rainbow colors. Great for learning CSS animations.",
    price: 24.99,
    language: "HTML/CSS/JS",
    difficulty: "Intermediate",
    image: "🌈",
    demoCode: `<div class="rainbow-text">Hello, World!</div>
<style>
  .rainbow-text {
    animation: rainbow 2s infinite;
  }
  @keyframes rainbow {
    0% { color: red; }
    50% { color: blue; }
    100% { color: green; }
  }
</style>`,
    features: [
      "CSS animations",
      "Rainbow colors",
      "Responsive design",
      "Modern styling",
    ],
    downloads: 8930,
    rating: 4.6,
  },
  {
    id: "3",
    name: "REST API Hello Service",
    description:
      "A professional REST API that serves hello world messages with authentication and rate limiting.",
    price: 49.99,
    language: "Node.js",
    difficulty: "Advanced",
    image: "🚀",
    demoCode: `app.get('/api/hello', authenticate, (req, res) => {
  res.json({
    message: 'Hello, World!',
    timestamp: new Date().toISOString(),
    user: req.user.name
  });
});`,
    features: [
      "JWT Authentication",
      "Rate limiting",
      "OpenAPI docs",
      "Docker ready",
    ],
    downloads: 3750,
    rating: 4.9,
  },
  {
    id: "4",
    name: "Interactive React Hello",
    description:
      "A modern React component with hooks, state management, and interactive features.",
    price: 34.99,
    language: "TypeScript",
    difficulty: "Intermediate",
    image: "⚛️",
    demoCode: `const HelloWorld: React.FC = () => {
  const [name, setName] = useState('World');
  
  return (
    <div>
      <input 
        value={name} 
        onChange={(e) => setName(e.target.value)} 
      />
      <h1>Hello, {name}!</h1>
    </div>
  );
};`,
    features: [
      "React hooks",
      "TypeScript support",
      "State management",
      "Component architecture",
    ],
    downloads: 12340,
    rating: 4.7,
  },
  {
    id: "5",
    name: "Machine Learning Hello",
    description:
      "An AI-powered hello world that uses machine learning to personalize greetings based on user behavior.",
    price: 79.99,
    language: "Python",
    difficulty: "Advanced",
    image: "🤖",
    demoCode: `import tensorflow as tf
from sklearn.feature_extraction.text import TfidfVectorizer

def personalized_hello(user_data):
    model = tf.keras.models.load_model('hello_model.h5')
    prediction = model.predict(user_data)
    return f"Hello, {prediction['greeting_style']}!"`,
    features: [
      "TensorFlow integration",
      "Personalization",
      "Data analytics",
      "ML pipeline",
    ],
    downloads: 1890,
    rating: 4.9,
  },
  {
    id: "6",
    name: "Mobile-First Hello App",
    description:
      "A responsive mobile application with touch gestures, push notifications, and offline support.",
    price: 59.99,
    language: "React Native",
    difficulty: "Advanced",
    image: "📱",
    demoCode: `export default function HelloWorldApp() {
  const [greeting, setGreeting] = useState('Hello, World!');
  
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => showNotification()}>
        <Text style={styles.greeting}>{greeting}</Text>
      </TouchableOpacity>
    </View>
  );
}`,
    features: [
      "Cross-platform",
      "Push notifications",
      "Offline support",
      "Native performance",
    ],
    downloads: 5670,
    rating: 4.5,
  },
];
