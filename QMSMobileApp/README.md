<<<<<<< HEAD
# QMSMoblileApp
=======
{
  "name": "qmsmobileapp-temp",
  "version": "1.0.0",
  "main": "node_modules/expo/AppEntry.js",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "@react-native-async-storage/async-storage": "1.18.2",
    "@react-navigation/bottom-tabs": "6",
    "@react-navigation/native": "6",
    "@react-navigation/native-stack": "6",
    "axios": "^1.15.0",
    "date-fns": "^4.1.0",
    "expo": "~49.0.23",
    "expo-status-bar": "~1.6.0",
    "react": "18.2.0",
    "react-native": "0.72.10",
    "react-native-gesture-handler": "~2.12.0",
    "react-native-paper": "^5.15.1",
    "react-native-safe-area-context": "4.6.3",
    "react-native-screens": "~3.22.0",
    "react-native-vector-icons": "^10.3.0",
    "socket.io-client": "^4.8.3",
    "expo-dev-client": "~2.4.13"
  },
  "devDependencies": {
    "@babel/core": "^7.20.0"
  },
  "private": true
}



QMSMobileApp/
│── App.js
│── app.json
│── package.json
│
│
└── src/
    │
    ├── assets/                # Static files (images, icons)
    │   ├── icon.png
    │   └── splash.png
    │
    ├── context/               # Global state management
    │   └── AuthContext.js
    │
    ├── navigation/            # Navigation configuration
    │   ├── AppNavigator.js    # Root navigator (decides auth/user flow)
    │   ├── AuthNavigator.js   # Login/Register flow
    │   └── UserNavigator.js   # Main app navigation (tabs/stack)
    │
    ├── screens/               # All UI screens
    │   │
    │   ├── auth/              # Authentication screens
    │   │   ├── LoginScreen.js
    │   │   ├── RegisterScreen.js
    │   │   ├── ForgotPassword.js
    │   │   ├── OTPScreen.js
    │   │   └── ResetPassword.js
    │   │
    │   └── user/              # User flow screens
    │       ├── HomeScreen.js
    │       ├── CategoryScreen.js
    │       ├── ServiceScreen.js
    │       ├── BranchScreen.js
    │       ├── SlotScreen.js
    │       ├── BookingScreen.js
    │       ├── QueueStatusScreen.js
    │       ├── HistoryScreen.js
    │       └── ProfileScreen.js
    │
    ├── services/              # API calls & backend communication
    │   ├── api.js                 # Axios config / base URL
    │   ├── authService.js        # Login/Register APIs
    │   ├── categoryService.js    # Categories APIs
    │   ├── serviceService.js     # Services APIs
    │   ├── branchService.js      # Branch APIs
    │   └── appointmentService.js # Booking & queue APIs
