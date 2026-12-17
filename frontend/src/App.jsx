import "./styles/global.css";
import "./styles/auth.css";
import "./styles/client.css";
import "./styles/admin.css";

import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext"

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
