
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import Hero from "../../components/home/Hero";
import MenuSection from "../../components/home/MenuSection";
import StorySection from "../../components/home/StorySection";
import DeliveryBanner from "../../components/home/DeliveryBanner";
import QuickOptions from "../../components/home/QuickOptions";

import ClientNotificationBell from "../../components/notification/ClientNotificationBell";
import pizzaService from "../../services/pizzaService";

const CART_STORAGE_KEY = "pizza-petes-cart";

// Lire le nombre d'articles du panier
function readCartCount() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart)
      ? parsedCart.reduce(
          (total, item) => total + Number(item.quantity || 0),
          0
        )
      : 0;
  } catch (error) {
    console.error("Erreur de lecture du panier :", error);
    return 0;
  }
}

function Home() {
  const navigate = useNavigate();

  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [activeCategory, setActiveCategory] = useState("Toutes");

  const [cartCount] = useState(readCartCount);

  // Charger les pizzas depuis le backend
  useEffect(() => {
    let isMounted = true;

    const fetchPizzas = async () => {
      try {
        const data = await pizzaService.getAvailablePizzas();

        if (isMounted) {
          setPizzas(Array.isArray(data) ? data : []);
          setMessage(
            Array.isArray(data)
              ? ""
              : "Les données reçues du serveur sont invalides."
          );
        }
      } catch (error) {
        console.error("Erreur de chargement des pizzas :", error);

        if (isMounted) {
          setMessage(
            "Impossible de charger les pizzas. Vérifie le serveur."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPizzas();

    return () => {
      isMounted = false;
    };
  }, []);

  // Navigation vers le menu
  const goToMenu = () => navigate("/menu");

  // Catégories disponibles
  const categories = [
    "Toutes",
    ...new Set(
      pizzas.map((pizza) => pizza.category).filter(Boolean)
    ),
  ];

  // Filtrer les pizzas
  const filteredPizzas =
    activeCategory === "Toutes"
      ? pizzas
      : pizzas.filter(
          (pizza) => pizza.category === activeCategory
        );

  return (
    <div className="app">
      <Navbar cartCount={cartCount} onOpenCart={goToMenu} />
      <ClientNotificationBell />
      <main>
        <Hero />

        {/* PP6.1 - Quick Options */}
        <QuickOptions />

        <MenuSection
          loading={loading}
          message={message}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          categories={categories}
          filteredPizzas={filteredPizzas}
          onAddToCart={goToMenu}
        />

        <StorySection />

        <DeliveryBanner />
      </main>

      <Footer />
    </div>
  );
}

export default Home;
