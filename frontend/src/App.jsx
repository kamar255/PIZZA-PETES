import "./styles/global.css";
import "./styles/auth.css";
import "./styles/client.css";
import "./styles/admin.css";

import AppRoutes from "./routes/AppRoutes";

function App() {
  // AuthProvider est déjà déclaré dans main.jsx
  return <AppRoutes />;
}

export default App;