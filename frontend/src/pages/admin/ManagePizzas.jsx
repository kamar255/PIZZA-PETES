
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Pizza,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";

import pizzaService from "../../services/pizzaService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";


import "./ManagePizzas.css";
const INITIAL_FORM = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  category: "",
  available: true,
};

// Nettoyer et normaliser le chemin avant l'enregistrement
const normalizeImagePath = (value) => {
  if (!value) return "";

  const path = value.trim();

  // URL Internet : conserver telle quelle
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  // Accepter public/images/... ou /images/...
  let cleanPath = path.replace(/^\/+/, "");
  cleanPath = cleanPath.replace(/^public\//i, "");

  return `/${cleanPath}`;
};

// Construire l'adresse utilisée par le navigateur
const getImageUrl = (value) => {
  const path = normalizeImagePath(value);

  if (!path) return "";

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return (
    window.location.origin +
    path
      .split("/")
      .map((part, index) =>
        index === 0 ? "" : encodeURIComponent(part)
      )
      .join("/")
  );
};

// Accepter les chemins locaux et les URL Internet
const isValidImagePath = (value) => {
  if (!value || !value.trim()) return true;

  const path = value.trim();

  const isInternetUrl = /^https?:\/\/\S+$/i.test(path);

  const isLocalImage =
    /^\/?public\/?images\/pizzas\/.+\.(jpg|jpeg|png|webp|gif)$/i.test(path) ||
    /^\/?images\/pizzas\/.+\.(jpg|jpeg|png|webp|gif)$/i.test(path);

  return isInternetUrl || isLocalImage;
};

function ManagePizzas() {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPizza, setEditingPizza] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  // Chargement initial des pizzas
  useEffect(() => {
    let isMounted = true;

    const initializePizzas = async () => {
      try {
        setError("");

        const response = await pizzaService.getAllPizzas();

        if (isMounted) {
          setPizzas(Array.isArray(response) ? response : []);
        }
      } catch (err) {
        console.error("Erreur chargement pizzas :", err);

        if (isMounted) {
          setError("Impossible de charger les pizzas.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializePizzas();

    return () => {
      isMounted = false;
    };
  }, []);

  // Recharger les pizzas après une opération
  const fetchPizzas = async () => {
    try {
      const response = await pizzaService.getAllPizzas();
      setPizzas(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error("Erreur actualisation pizzas :", err);
      setError("Impossible d'actualiser les pizzas.");
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPizzas();
    setRefreshing(false);
  };

  // Ajouter une pizza
  const openAddModal = () => {
    setEditingPizza(null);
    setForm(INITIAL_FORM);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  // Modifier une pizza
  const openEditModal = (pizza) => {
    setEditingPizza(pizza);

    setForm({
      name: pizza.name || "",
      description: pizza.description || "",
      price: pizza.price ?? "",
      imageUrl: pizza.imageUrl || "",
      category: pizza.category || "",
      available: pizza.available ?? true,
    });

    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingPizza(null);
    setForm(INITIAL_FORM);
    setError("");
  };

  // Gestion des champs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Enregistrement
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Le nom de la pizza est obligatoire.");
      return;
    }

    if (form.price === "" || Number(form.price) <= 0) {
      setError("Le prix doit être supérieur à zéro.");
      return;
    }

    if (!isValidImagePath(form.imageUrl)) {
      setError(
        "Le chemin de l'image est incorrect. Utilise /images/pizzas/nom-image.jpg ou une URL Internet."
      );
      return;
    }

    const pizzaData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      imageUrl: normalizeImagePath(form.imageUrl),
      category: form.category.trim(),
      available: form.available,
    };

    try {
      setSaving(true);

      if (editingPizza) {
        await pizzaService.updatePizza(editingPizza.id, pizzaData);
        setSuccess("Pizza modifiée avec succès.");
      } else {
        await pizzaService.createPizza(pizzaData);
        setSuccess("Pizza ajoutée avec succès.");
      }

      setModalOpen(false);
      setEditingPizza(null);
      setForm(INITIAL_FORM);

      await fetchPizzas();
    } catch (err) {
      console.error("Erreur enregistrement pizza :", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Une erreur est survenue pendant l'enregistrement."
      );
    } finally {
      setSaving(false);
    }
  };

  // Suppression
  const handleDelete = async (pizza) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la pizza "${pizza.name}" ?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(pizza.id);
      setError("");
      setSuccess("");

      await pizzaService.deletePizza(pizza.id);

      setPizzas((previous) =>
        previous.filter((item) => item.id !== pizza.id)
      );

      setSuccess("Pizza supprimée avec succès.");
    } catch (err) {
      console.error("Erreur suppression pizza :", err);
      setError("Impossible de supprimer cette pizza.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-layout pizzas-page">
      <AdminSidebar />

      <main className="admin-main">
        <AdminNavbar />

        <div className="pizzas-content">
          <div className="pizzas-heading">
            <div>
              <h1>Gestion des pizzas</h1>
              <p>Gérez les pizzas, leurs prix et leurs images.</p>
            </div>

            <button className="pizzas-primary-btn" onClick={openAddModal}>
              <Plus size={18} />
              Ajouter une pizza
            </button>
          </div>

          {error && (
            <div className="pizzas-message pizzas-error">{error}</div>
          )}

          {success && (
            <div className="pizzas-message pizzas-success">{success}</div>
          )}

          <div className="pizzas-toolbar">
            <span>{pizzas.length} pizza(s)</span>

            <button
              className="pizzas-refresh"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw size={15} />
              {refreshing ? "Actualisation..." : "Actualiser"}
            </button>
          </div>

          {loading ? (
            <div className="manage-pizza-empty">Chargement des pizzas...</div>
          ) : pizzas.length === 0 ? (
            <div className="manage-pizza-empty">
              <Pizza size={38} />
              <p>Aucune pizza disponible.</p>
            </div>
          ) : (
            <div className="pizzas-table-wrap">
              <table className="pizzas-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Nom</th>
                    <th>Catégorie</th>
                    <th>Prix</th>
                    <th>Disponibilité</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pizzas.map((pizza) => {
                    const imageUrl = getImageUrl(pizza.imageUrl);

                    return (
                      <tr key={pizza.id}>
                        <td>
                          {imageUrl ? (
                            <img
                              className="admin-pizza-thumb"
                              src={imageUrl}
                              alt={pizza.name}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="pizza-image-placeholder">
                              <ImageIcon size={22} />
                            </div>
                          )}
                        </td>

                        <td>
                          <span className="pizza-name">{pizza.name}</span>
                        </td>

                        <td className="pizza-category">
                          {pizza.category || "—"}
                        </td>

                        <td className="pizza-price">
                          {Number(pizza.price).toFixed(2)} DT
                        </td>

                        <td>
                          <span
                            className={`pizza-status ${
                              pizza.available ? "available" : "unavailable"
                            }`}
                          >
                            {pizza.available
                              ? "Disponible"
                              : "Indisponible"}
                          </span>
                        </td>

                        <td>
                          <div className="pizza-actions">
                            <button
                              className="pizza-action-btn"
                              title="Modifier"
                              onClick={() => openEditModal(pizza)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="pizza-action-btn delete"
                              title="Supprimer"
                              disabled={deletingId === pizza.id}
                              onClick={() => handleDelete(pizza)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="pizza-modal-overlay">
          <div className="pizza-modal">
            <div className="pizza-modal-header">
              <h2>
                {editingPizza ? "Modifier la pizza" : "Ajouter une pizza"}
              </h2>

              <button
                className="pizza-modal-close"
                onClick={closeModal}
                disabled={saving}
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <form className="pizza-form" onSubmit={handleSubmit}>
              <div className="pizza-form-group">
                <label htmlFor="pizza-name">Nom de la pizza *</label>
                <input
                  id="pizza-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ex : 4 Fromages"
                  required
                />
              </div>

              <div className="pizza-form-group">
                <label htmlFor="pizza-description">Description</label>
                <textarea
                  id="pizza-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Description de la pizza..."
                />
              </div>

              <div className="pizza-form-row">
                <div className="pizza-form-group">
                  <label htmlFor="pizza-price">Prix (DT) *</label>
                  <input
                    id="pizza-price"
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Ex : 18.00"
                    required
                  />
                </div>

                <div className="pizza-form-group">
                  <label htmlFor="pizza-category">Catégorie</label>
                  <input
                    id="pizza-category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="Ex : Classique"
                  />
                </div>
              </div>

              <div className="pizza-form-group">
                <label htmlFor="pizza-image">
                  Chemin de l'image ou URL Internet
                </label>

                <input
                  id="pizza-image"
                  name="imageUrl"
                  type="text"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="/images/pizzas/4 Fromages.jpg"
                />

                {form.imageUrl.trim() && (
                  <div className="pizza-image-preview">
                    <img
                      src={getImageUrl(form.imageUrl)}
                      alt="Aperçu de la pizza"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <span>Aperçu de l'image</span>
                  </div>
                )}
              </div>

              <label className="pizza-available-check">
                <input
                  type="checkbox"
                  name="available"
                  checked={form.available}
                  onChange={handleChange}
                />
                Pizza disponible à la commande
              </label>

              <div className="pizza-modal-actions">
                <button
                  type="button"
                  className="pizza-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="pizza-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Enregistrement..."
                    : editingPizza
                    ? "Enregistrer les modifications"
                    : "Ajouter la pizza"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagePizzas;
