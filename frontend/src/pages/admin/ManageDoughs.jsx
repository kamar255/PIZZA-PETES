
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Wheat,
  CheckCircle,
  XCircle,
} from "lucide-react";

import doughService from "../../services/doughService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import Loader from "../../components/common/Loader";


import "./ManageDoughs.css";
const INITIAL_FORM = {
  name: "",
  description: "",
  extraPrice: "0",
  available: true,
};

function ManageDoughs() {
  const [doughs, setDoughs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDough, setEditingDough] = useState(null);
  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchDoughs = useCallback(async () => {
    try {
      setError("");

      const response = await doughService.getAllDoughs();
      const data = Array.isArray(response)
        ? response
        : response?.data || [];

      setDoughs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur chargement pâtes :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de charger les pâtes."
      );
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
  let isMounted = true;

  const loadDoughs = async () => {
    try {
      setError("");

      const response = await doughService.getAllDoughs();
      const data = Array.isArray(response)
        ? response
        : response?.data || [];

      if (isMounted) {
        setDoughs(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Erreur chargement pâtes :", err);

      if (isMounted) {
        setError(
          err.response?.data?.message ||
          "Impossible de charger les pâtes."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  loadDoughs();

  return () => {
    isMounted = false;
  };
}, []);

  const openAddModal = () => {
    setEditingDough(null);
    setFormData({ ...INITIAL_FORM });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (dough) => {
    setEditingDough(dough);

    setFormData({
      name: dough.name || "",
      description: dough.description || "",
      extraPrice: String(dough.extraPrice ?? dough.price ?? 0),
      available: dough.available ?? true,
    });

    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingDough(null);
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
      setError("Le nom de la pâte est obligatoire.");
      return;
    }

    if (formData.extraPrice === "") {
      setError("Veuillez saisir un supplément valide.");
      return;
    }

    const extraPrice = Number(formData.extraPrice);

    if (!Number.isFinite(extraPrice) || extraPrice < 0) {
      setError("Veuillez saisir un supplément valide.");
      return;
    }

    const doughData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      extraPrice,
      available: formData.available,
    };

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingDough) {
        await doughService.updateDough(
          editingDough.id,
          doughData
        );

        setSuccess("Pâte modifiée avec succès.");
      } else {
        await doughService.createDough(doughData);

        setSuccess("Pâte ajoutée avec succès.");
      }

      setIsModalOpen(false);
      setEditingDough(null);
      setFormData({ ...INITIAL_FORM });

      await fetchDoughs();
    } catch (err) {
      console.error("Erreur sauvegarde pâte :", err);

      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (dough) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la pâte "${dough.name}" ?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(dough.id);
      setError("");
      setSuccess("");

      await doughService.deleteDough(dough.id);

      setSuccess("Pâte supprimée avec succès.");
      await fetchDoughs();
    } catch (err) {
      console.error("Erreur suppression pâte :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cette pâte."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const availableCount = doughs.filter(
    (dough) => dough.available
  ).length;

  const unavailableCount = doughs.length - availableCount;

  if (loading) {
    return <Loader message="Chargement des pâtes..." fullScreen />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminNavbar title="Gestion des pâtes" />

        <main className="admin-content">
          <div className="doughs-page">
            <div className="doughs-heading">
              <div>
                <h1>Gestion des pâtes</h1>
                <p>
                  Gérez les différents types de pâtes de vos pizzas.
                </p>
              </div>

              <button
                type="button"
                className="doughs-add-button"
                onClick={openAddModal}
              >
                <Plus size={17} />
                Ajouter une pâte
              </button>
            </div>

            {error && (
              <div className="doughs-alert error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="doughs-alert success" role="status">
                {success}
              </div>
            )}

            <section className="doughs-summary">
              <div className="doughs-summary-item">
                <Wheat className="doughs-summary-icon" size={23} />
                <div>
                  <span>Total des pâtes</span>
                  <strong>{doughs.length}</strong>
                </div>
              </div>

              <div className="doughs-summary-item">
                <CheckCircle
                  className="doughs-summary-icon"
                  size={23}
                />
                <div>
                  <span>Pâtes disponibles</span>
                  <strong>{availableCount}</strong>
                </div>
              </div>

              <div className="doughs-summary-item">
                <XCircle
                  className="doughs-summary-icon"
                  size={23}
                />
                <div>
                  <span>Pâtes indisponibles</span>
                  <strong>{unavailableCount}</strong>
                </div>
              </div>
            </section>

            <section>
              <div className="doughs-list-heading">
                <div>
                  <h2>Liste des pâtes</h2>
                  <p>
                    Consultez et gérez les types de pâtes proposés.
                  </p>
                </div>

                <span className="doughs-count">
                  {doughs.length} élément(s)
                </span>
              </div>

              {doughs.length === 0 ? (
                <div className="doughs-empty">
                  <Wheat size={35} />
                  <h3>Aucune pâte disponible</h3>
                  <p>
                    Ajoutez votre premier type de pâte pour commencer.
                  </p>
                </div>
              ) : (
                <div className="doughs-table-wrap">
                  <table className="doughs-table">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Description</th>
                        <th>Supplément</th>
                        <th>Disponibilité</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {doughs.map((dough) => (
                        <tr key={dough.id}>
                          <td>
                            <div className="dough-name-cell">
                              <div className="dough-icon">
                                <Wheat size={17} />
                              </div>
                              <strong>{dough.name}</strong>
                            </div>
                          </td>

                          <td>
                            <span className="dough-description">
                              {dough.description || "Aucune description"}
                            </span>
                          </td>

                          <td>
                            <span className="dough-price">
                              {Number(
                                dough.extraPrice ?? dough.price ?? 0
                              ).toFixed(2)} DT
                            </span>
                          </td>

                          <td>
                            <span
                              className={`dough-availability ${
                                dough.available
                                  ? "available"
                                  : "unavailable"
                              }`}
                            >
                              {dough.available ? (
                                <CheckCircle size={12} />
                              ) : (
                                <XCircle size={12} />
                              )}

                              {dough.available
                                ? "Disponible"
                                : "Indisponible"}
                            </span>
                          </td>

                          <td>
                            <div className="doughs-actions">
                              <button
                                type="button"
                                className="doughs-action edit"
                                onClick={() => openEditModal(dough)}
                                title="Modifier"
                                aria-label={`Modifier ${dough.name}`}
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="doughs-action delete"
                                onClick={() => handleDelete(dough)}
                                disabled={deletingId === dough.id}
                                title="Supprimer"
                                aria-label={`Supprimer ${dough.name}`}
                              >
                                <Trash2 size={15} />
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
          className="doughs-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="doughs-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="doughs-modal-title"
          >
            <div className="doughs-modal-header">
              <div>
                <small>PIZZA PETE'S ADMINISTRATION</small>
                <h2 id="doughs-modal-title">
                  {editingDough
                    ? "Modifier la pâte"
                    : "Nouvelle pâte"}
                </h2>
              </div>

              <button
                type="button"
                className="doughs-close"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            <form className="doughs-form" onSubmit={handleSubmit}>
              <div className="doughs-field">
                <label htmlFor="dough-name">
                  Nom de la pâte
                </label>
                <input
                  id="dough-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex : Fine, Épaisse, Sans gluten"
                  required
                />
              </div>

              <div className="doughs-field">
                <label htmlFor="dough-description">
                  Description
                </label>
                <textarea
                  id="dough-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Description de la pâte..."
                />
              </div>

              <div className="doughs-field">
                <label htmlFor="dough-extra-price">
                  Supplément de prix (DT)
                </label>
                <input
                  id="dough-extra-price"
                  name="extraPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.extraPrice}
                  onChange={handleChange}
                  placeholder="Ex : 2.00"
                  required
                />
              </div>

              <label className="doughs-availability-control">
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleChange}
                />
                Pâte disponible pour les clients
              </label>

              {error && (
                <div className="doughs-alert error" role="alert">
                  {error}
                </div>
              )}

              <div className="doughs-modal-actions">
                <button
                  type="button"
                  className="doughs-modal-button"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="doughs-modal-button primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Enregistrement..."
                    : editingDough
                      ? "Enregistrer les modifications"
                      : "Ajouter la pâte"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageDoughs;
