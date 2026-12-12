
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Ruler,
  CheckCircle,
  XCircle,
} from "lucide-react";

import sizeService from "../../services/sizeService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import Loader from "../../components/common/Loader";


import "./ManageSizes.css";
const INITIAL_FORM = {
  name: "",
  description: "",
  extraPrice: "0",
  available: true,
};

function ManageSizes() {
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSize, setEditingSize] = useState(null);
  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchSizes = useCallback(async () => {
    try {
      setError("");

      const response = await sizeService.getAllSizes();
      const data = Array.isArray(response)
        ? response
        : response?.data || [];

      setSizes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Erreur chargement tailles :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de charger les tailles."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadSizes = async () => {
      try {
        const response = await sizeService.getAllSizes();
        const data = Array.isArray(response)
          ? response
          : response?.data || [];

        if (isMounted) {
          setSizes(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        console.error("Erreur chargement tailles :", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Impossible de charger les tailles."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSizes();

    return () => {
      isMounted = false;
    };
  }, []);

  const openAddModal = () => {
    setEditingSize(null);
    setFormData({ ...INITIAL_FORM });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const openEditModal = (size) => {
    setEditingSize(size);

    setFormData({
      name: size.name || "",
      description: size.description || "",
      extraPrice: String(size.extraPrice ?? size.price ?? 0),
      available: size.available ?? true,
    });

    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingSize(null);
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
      setError("Le nom de la taille est obligatoire.");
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

    const sizeData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      extraPrice,
      available: formData.available,
    };

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingSize) {
        await sizeService.updateSize(editingSize.id, sizeData);
        setSuccess("Taille modifiée avec succès.");
      } else {
        await sizeService.createSize(sizeData);
        setSuccess("Taille ajoutée avec succès.");
      }

      setIsModalOpen(false);
      setEditingSize(null);
      setFormData({ ...INITIAL_FORM });

      await fetchSizes();
    } catch (err) {
      console.error("Erreur sauvegarde taille :", err);

      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors de l'enregistrement."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (size) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer la taille "${size.name}" ?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(size.id);
      setError("");
      setSuccess("");

      await sizeService.deleteSize(size.id);

      setSuccess("Taille supprimée avec succès.");
      await fetchSizes();
    } catch (err) {
      console.error("Erreur suppression taille :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cette taille."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const availableCount = sizes.filter(
    (size) => size.available
  ).length;

  const unavailableCount = sizes.length - availableCount;

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminNavbar />

        <main className="admin-content">
          <div className="sizes-page">
            <div className="sizes-heading">
              <div>
                <h1>Gestion des tailles</h1>
                <p>
                  Gérez les formats de pizzas et leurs suppléments.
                </p>
              </div>

              <button
                type="button"
                className="sizes-add-button"
                onClick={openAddModal}
              >
                <Plus size={17} />
                Ajouter une taille
              </button>
            </div>

            {error && (
              <div className="sizes-alert error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="sizes-alert success" role="status">
                {success}
              </div>
            )}

            <section className="sizes-summary">
              <div className="sizes-summary-item">
                <Ruler className="sizes-summary-icon" size={23} />
                <div>
                  <span>Total des tailles</span>
                  <strong>{sizes.length}</strong>
                </div>
              </div>

              <div className="sizes-summary-item">
                <CheckCircle className="sizes-summary-icon" size={23} />
                <div>
                  <span>Tailles disponibles</span>
                  <strong>{availableCount}</strong>
                </div>
              </div>

              <div className="sizes-summary-item">
                <XCircle className="sizes-summary-icon" size={23} />
                <div>
                  <span>Tailles indisponibles</span>
                  <strong>{unavailableCount}</strong>
                </div>
              </div>
            </section>

            <section>
              <div className="sizes-list-heading">
                <div>
                  <h2>Liste des tailles</h2>
                  <p>
                    Consultez et gérez les formats proposés aux clients.
                  </p>
                </div>

                <span className="sizes-count">
                  {sizes.length} élément(s)
                </span>
              </div>

              {sizes.length === 0 ? (
                <div className="sizes-empty">
                  <Ruler size={35} />
                  <h3>Aucune taille disponible</h3>
                  <p>
                    Ajoutez votre premier format de pizza pour commencer.
                  </p>
                </div>
              ) : (
                <div className="sizes-table-wrap">
                  <table className="sizes-table">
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
                      {sizes.map((size) => (
                        <tr key={size.id}>
                          <td>
                            <div className="size-name-cell">
                              <div className="size-icon">
                                <Ruler size={17} />
                              </div>
                              <strong>{size.name}</strong>
                            </div>
                          </td>

                          <td>
                            <span className="size-description">
                              {size.description || "Aucune description"}
                            </span>
                          </td>

                          <td>
                            <span className="size-price">
                              {Number(
                                size.extraPrice ?? size.price ?? 0
                              ).toFixed(2)}{" "}
                              DT
                            </span>
                          </td>

                          <td>
                            <span
                              className={`size-availability ${
                                size.available
                                  ? "available"
                                  : "unavailable"
                              }`}
                            >
                              {size.available ? (
                                <CheckCircle size={12} />
                              ) : (
                                <XCircle size={12} />
                              )}

                              {size.available
                                ? "Disponible"
                                : "Indisponible"}
                            </span>
                          </td>

                          <td>
                            <div className="sizes-actions">
                              <button
                                type="button"
                                className="sizes-action edit"
                                onClick={() => openEditModal(size)}
                                title="Modifier"
                                aria-label={`Modifier ${size.name}`}
                              >
                                <Pencil size={15} />
                              </button>

                              <button
                                type="button"
                                className="sizes-action delete"
                                onClick={() => handleDelete(size)}
                                disabled={deletingId === size.id}
                                title="Supprimer"
                                aria-label={`Supprimer ${size.name}`}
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
          className="sizes-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="sizes-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sizes-modal-title"
          >
            <div className="sizes-modal-header">
              <div>
                <small>PIZZA PETE'S ADMINISTRATION</small>
                <h2 id="sizes-modal-title">
                  {editingSize
                    ? "Modifier la taille"
                    : "Nouvelle taille"}
                </h2>
              </div>

              <button
                type="button"
                className="sizes-close"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            <form className="sizes-form" onSubmit={handleSubmit}>
              <div className="sizes-field">
                <label htmlFor="size-name">Nom de la taille</label>
                <input
                  id="size-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex : Petite, Moyenne, Grande"
                  required
                />
              </div>

              <div className="sizes-field">
                <label htmlFor="size-description">Description</label>
                <textarea
                  id="size-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Description de la taille..."
                />
              </div>

              <div className="sizes-field">
                <label htmlFor="size-extra-price">
                  Supplément de prix (DT)
                </label>
                <input
                  id="size-extra-price"
                  name="extraPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.extraPrice}
                  onChange={handleChange}
                  placeholder="Ex : 3.00"
                  required
                />
              </div>

              <label className="sizes-availability-control">
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleChange}
                />
                Taille disponible pour les clients
              </label>

              {error && (
                <div className="sizes-alert error" role="alert">
                  {error}
                </div>
              )}

              <div className="sizes-modal-actions">
                <button
                  type="button"
                  className="sizes-modal-button"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="sizes-modal-button primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Enregistrement..."
                    : editingSize
                      ? "Enregistrer les modifications"
                      : "Ajouter la taille"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageSizes;
