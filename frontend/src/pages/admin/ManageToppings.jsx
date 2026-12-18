
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Leaf,
  RefreshCw,
  CheckCircle,
  XCircle,
} from "lucide-react";

import toppingService from "../../services/toppingService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import Loader from "../../components/common/Loader";


import "./ManageToppings.css";
const INITIAL_FORM = {
  name: "",
  description: "",
  price: "0",
  available: true,
};

function ManageToppings() {
  const [toppings, setToppings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTopping, setEditingTopping] = useState(null);
  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchToppings = useCallback(async () => {
    try {
      setError("");

      const response = await toppingService.getAllToppings();
      const data = Array.isArray(response)
        ? response
        : response?.data || [];

      setToppings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur chargement garnitures :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de charger les garnitures."
      );
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
  let isMounted = true;

  const loadToppings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await toppingService.getAllToppings();

      const data = Array.isArray(response)
        ? response
        : response?.data || [];

      if (isMounted) {
        setToppings(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Erreur chargement garnitures :", err);

      if (isMounted) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger les garnitures."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  loadToppings();

  return () => {
    isMounted = false;
  };
}, []);

  const openAddModal = () => {
    setEditingTopping(null);
    setFormData({ ...INITIAL_FORM });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (topping) => {
    setEditingTopping(topping);

    setFormData({
      name: topping.name || "",
      description: topping.description || "",
      price: String(topping.price ?? 0),
      available: topping.available ?? true,
    });

    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingTopping(null);
    setFormData({ ...INITIAL_FORM });
    setError("");
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      setError("Le nom de la garniture est obligatoire.");
      return;
    }

    if (formData.price === "") {
      setError("Veuillez saisir un prix valide.");
      return;
    }

    const price = Number(formData.price);

    if (!Number.isFinite(price) || price < 0) {
      setError("Veuillez saisir un prix valide.");
      return;
    }

    const toppingData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price,
      available: formData.available,
    };

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingTopping) {
        await toppingService.updateTopping(
          editingTopping.id,
          toppingData
        );

        setSuccess("Garniture modifiée avec succès.");
      } else {
        await toppingService.createTopping(toppingData);

        setSuccess("Garniture ajoutée avec succès.");
      }

      setIsModalOpen(false);
      setEditingTopping(null);
      setFormData({ ...INITIAL_FORM });

      await fetchToppings();
    } catch (err) {
      console.error("Erreur sauvegarde garniture :", err);

      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (topping) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la garniture "${topping.name}" ?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(topping.id);
      setError("");
      setSuccess("");

      await toppingService.deleteTopping(topping.id);

      setSuccess("Garniture supprimée avec succès.");
      await fetchToppings();
    } catch (err) {
      console.error("Erreur suppression garniture :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cette garniture."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const availableCount = toppings.filter(
    (topping) => topping.available
  ).length;

  const unavailableCount = toppings.length - availableCount;

  if (loading) {
    return <Loader message="Chargement des garnitures..." fullScreen />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminNavbar title="Gestion des garnitures" />

        <main className="admin-content">
          <div className="toppings-page">
            <div className="toppings-heading">
              <div>
                <h1>Gestion des garnitures</h1>
                <p>
                  Gérez les ingrédients supplémentaires de vos pizzas.
                </p>
              </div>

              <button
                type="button"
                className="toppings-add-button"
                onClick={openAddModal}
              >
                <Plus size={17} />
                Ajouter une garniture
              </button>
            </div>

            {error && (
              <div className="toppings-alert error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="toppings-alert success" role="status">
                {success}
              </div>
            )}

            <section className="toppings-summary">
              <div className="toppings-summary-item">
                <Leaf className="toppings-summary-icon" size={23} />
                <div>
                  <span>Total des garnitures</span>
                  <strong>{toppings.length}</strong>
                </div>
              </div>

              <div className="toppings-summary-item">
                <CheckCircle
                  className="toppings-summary-icon"
                  size={23}
                />
                <div>
                  <span>Garnitures disponibles</span>
                  <strong>{availableCount}</strong>
                </div>
              </div>

              <div className="toppings-summary-item">
                <XCircle
                  className="toppings-summary-icon"
                  size={23}
                />
                <div>
                  <span>Garnitures indisponibles</span>
                  <strong>{unavailableCount}</strong>
                </div>
              </div>
            </section>

            <section>
              <div className="toppings-list-heading">
                <div>
                  <h2>Liste des garnitures</h2>
                  <p>
                    Consultez et gérez les ingrédients supplémentaires.
                  </p>
                </div>

                <span className="toppings-count">
                  {toppings.length} élément(s)
                </span>
              </div>

              {toppings.length === 0 ? (
                <div className="toppings-empty">
                  <Leaf size={35} />
                  <h3>Aucune garniture disponible</h3>
                  <p>
                    Ajoutez votre première garniture pour commencer.
                  </p>
                </div>
              ) : (
                <div className="toppings-table-wrap">
                  <table className="toppings-table">
                    <thead>
                      <tr>
                        <th>Garniture</th>
                        <th>Description</th>
                        <th>Prix</th>
                        <th>Disponibilité</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {toppings.map((topping) => (
                        <tr key={topping.id}>
                          <td>
                            <div className="topping-name-cell">
                              <div className="topping-icon">
                                <Leaf size={17} />
                              </div>
                              <strong>{topping.name}</strong>
                            </div>
                          </td>

                          <td>
                            <span className="topping-description">
                              {topping.description || "Aucune description"}
                            </span>
                          </td>

                          <td>
                            <span className="topping-price">
                              {Number(topping.price ?? 0).toFixed(2)} DT
                            </span>
                          </td>

                          <td>
                            <span
                              className={`topping-availability ${
                                topping.available
                                  ? "available"
                                  : "unavailable"
                              }`}
                            >
                              {topping.available ? (
                                <CheckCircle size={12} />
                              ) : (
                                <XCircle size={12} />
                              )}

                              {topping.available
                                ? "Disponible"
                                : "Indisponible"}
                            </span>
                          </td>

                          <td>
                            <div className="toppings-actions">
                              <button
                                type="button"
                                className="toppings-action edit"
                                onClick={() => openEditModal(topping)}
                                title="Modifier"
                                aria-label={`Modifier ${topping.name}`}
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="toppings-action delete"
                                onClick={() => handleDelete(topping)}
                                disabled={deletingId === topping.id}
                                title="Supprimer"
                                aria-label={`Supprimer ${topping.name}`}
                              >
                                {deletingId === topping.id ? (
                                  <RefreshCw size={14} />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {isModalOpen && (
        <div
          className="toppings-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="toppings-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="toppings-modal-title"
          >
            <div className="toppings-modal-header">
              <div>
                <small>PIZZA PETE'S ADMINISTRATION</small>
                <h2 id="toppings-modal-title">
                  {editingTopping
                    ? "Modifier la garniture"
                    : "Nouvelle garniture"}
                </h2>
              </div>

              <button
                type="button"
                className="toppings-close"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            <form className="toppings-form" onSubmit={handleSubmit}>
              <div className="toppings-field">
                <label htmlFor="topping-name">
                  Nom de la garniture
                </label>
                <input
                  id="topping-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex : Mozzarella, Olives, Champignons"
                  required
                />
              </div>

              <div className="toppings-field">
                <label htmlFor="topping-description">
                  Description
                </label>
                <textarea
                  id="topping-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Description de la garniture..."
                />
              </div>

              <div className="toppings-field">
                <label htmlFor="topping-price">
                  Prix supplémentaire (DT)
                </label>
                <input
                  id="topping-price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Ex : 2.00"
                  required
                />
              </div>

              <label className="toppings-availability-control">
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleChange}
                />
                Garniture disponible pour les clients
              </label>

              {error && (
                <div className="toppings-alert error" role="alert">
                  {error}
                </div>
              )}

              <div className="toppings-modal-actions">
                <button
                  type="button"
                  className="toppings-modal-button"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="toppings-modal-button primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Enregistrement..."
                    : editingTopping
                      ? "Enregistrer les modifications"
                      : "Ajouter la garniture"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageToppings;
