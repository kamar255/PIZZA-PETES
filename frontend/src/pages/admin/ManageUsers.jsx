
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Trash2,
  RefreshCw,
  Search,
  UserRound,
  ShieldCheck,
  Mail,
  Phone,
  Truck,
  Pencil,
  Power,
} from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";
import Loader from "../../components/common/Loader";
import userService from "../../services/userService";

import "./ManageUsers.css";

function getUserName(user) {
  if (!user) return "Non renseigné";

  const fullName = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(" ");

  return fullName || user.name || "Non renseigné";
}

function getRole(user) {
  return String(user?.role || "CLIENT")
    .replace(/^ROLE_/, "")
    .toUpperCase();
}

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToToggle, setUserToToggle] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [savingId, setSavingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    const data = await userService.getAllUsers();

    if (!Array.isArray(data)) {
      throw new Error(
        "Le serveur a retourné un format d'utilisateurs invalide."
      );
    }

    setUsers(data);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initializeUsers = async () => {
      try {
        const data = await userService.getAllUsers();

        if (!Array.isArray(data)) {
          throw new Error(
            "Le serveur a retourné un format d'utilisateurs invalide."
          );
        }

        if (isMounted) {
          setUsers(data);
          setError("");
        }
      } catch (err) {
        console.error("Erreur de chargement des utilisateurs :", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Impossible de charger les utilisateurs."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");
      setSuccess("");

      await fetchUsers();
      setSuccess("Liste des utilisateurs actualisée.");
    } catch (err) {
      console.error("Erreur d'actualisation :", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Impossible d'actualiser les utilisateurs."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // Activer / désactiver un compte après confirmation
  const handleToggleStatus = async () => {
    if (!userToToggle?.id) return;

    const target = userToToggle;
    const newStatus = target.enabled === false;

    try {
      setSavingId(target.id);
      setError("");
      setSuccess("");

      const updated = await userService.updateUserStatus(
        target.id,
        newStatus
      );

      setUsers((previous) =>
        previous.map((u) =>
          u.id === target.id
            ? { ...u, ...updated, enabled: updated?.enabled ?? newStatus }
            : u
        )
      );

      setSuccess(
        newStatus
          ? "Le compte a été activé."
          : "Le compte a été désactivé."
      );
    } catch (err) {
      console.error("Erreur de changement de statut :", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Impossible de modifier le statut du compte."
      );
    } finally {
      setSavingId(null);
      setUserToToggle(null);
    }
  };

  // Ouvrir le formulaire de modification
  const openEdit = (user) => {
    setError("");
    setSuccess("");
    setEditForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      phone: user.phone || "",
    });
    setEditingUser(user);
  };

  // Enregistrer la modification d'un utilisateur
  const handleSaveEdit = async (event) => {
    event.preventDefault();

    if (!editingUser?.id) return;

    if (
      !editForm.firstName.trim() ||
      !editForm.lastName.trim() ||
      !editForm.email.trim()
    ) {
      setError("Le prénom, le nom et l'e-mail sont obligatoires.");
      return;
    }

    try {
      setSavingId(editingUser.id);
      setError("");
      setSuccess("");

      const updated = await userService.updateUser(editingUser.id, {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
      });

      setUsers((previous) =>
        previous.map((u) =>
          u.id === editingUser.id ? { ...u, ...updated } : u
        )
      );

      setSuccess("L'utilisateur a été modifié avec succès.");
      setEditingUser(null);
    } catch (err) {
      console.error("Erreur de modification :", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Impossible de modifier l'utilisateur."
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async () => {
    if (!userToDelete?.id) return;

    if (getRole(userToDelete) === "ADMIN") {
      setError(
        "La suppression d'un compte administrateur est désactivée."
      );
      setUserToDelete(null);
      return;
    }

    try {
      setDeletingId(userToDelete.id);
      setError("");
      setSuccess("");

      await userService.deleteUser(userToDelete.id);

      setUsers((currentUsers) =>
        currentUsers.filter(
          (currentUser) => currentUser.id !== userToDelete.id
        )
      );

      setSuccess("Utilisateur supprimé avec succès.");
      setUserToDelete(null);
    } catch (err) {
      console.error("Erreur de suppression :", err);

      setError(
        err.response?.data?.message ||
          "Impossible de supprimer cet utilisateur."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return users;

    return users.filter((user) => {
      const name = getUserName(user).toLowerCase();
      const email = (user.email || "").toLowerCase();
      const phone = (user.phone || "").toLowerCase();

      return (
        name.includes(search) ||
        email.includes(search) ||
        phone.includes(search)
      );
    });
  }, [users, searchTerm]);

  // Statistiques séparées selon les rôles
  const adminCount = users.filter(
    (user) => getRole(user) === "ADMIN"
  ).length;

  const clientCount = users.filter(
    (user) => getRole(user) === "CLIENT"
  ).length;

  const livreurCount = users.filter(
    (user) => getRole(user) === "LIVREUR"
  ).length;

  if (loading) {
    return (
      <Loader
        message="Chargement des utilisateurs..."
        fullScreen
      />
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminNavbar title="Gestion des utilisateurs" />

        <main className="admin-content">
          <div className="users-page">
            {/* EN-TÊTE */}
            <div className="users-page-header">
              <div>
                <span className="users-eyebrow">
                  ADMINISTRATION
                </span>

                <h1>Gestion des utilisateurs</h1>

                <p>
                  Consultez et gérez les comptes de vos utilisateurs.
                </p>
              </div>

              <button
                type="button"
                className="users-refresh-button"
                onClick={handleRefresh}
                disabled={refreshing || deletingId !== null}
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />

                {refreshing ? "Actualisation..." : "Actualiser"}
              </button>
            </div>

            {/* MESSAGES */}
            {error && (
              <div className="users-alert error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="users-alert success" role="status">
                {success}
              </div>
            )}

            {/* STATISTIQUES */}
            <section className="users-summary">
              <div className="users-summary-item">
                <Users
                  className="users-summary-icon"
                  size={24}
                />
                <div>
                  <span>Total des utilisateurs</span>
                  <strong>{users.length}</strong>
                </div>
              </div>

              <div className="users-summary-item">
                <UserRound
                  className="users-summary-icon"
                  size={24}
                />
                <div>
                  <span>Clients</span>
                  <strong>{clientCount}</strong>
                </div>
              </div>

              <div className="users-summary-item">
                <ShieldCheck
                  className="users-summary-icon"
                  size={24}
                />
                <div>
                  <span>Administrateurs</span>
                  <strong>{adminCount}</strong>
                </div>
              </div>

              <div className="users-summary-item">
                <Truck
                  className="users-summary-icon"
                  size={24}
                />
                <div>
                  <span>Livreurs</span>
                  <strong>{livreurCount}</strong>
                </div>
              </div>
            </section>

            {/* LISTE DES UTILISATEURS */}
            <section>
              <div className="users-toolbar">
                <div>
                  <h2>Liste des utilisateurs</h2>
                  <p>
                    Consultez les informations et les rôles des comptes.
                  </p>
                </div>

                <div className="users-search-box">
                  <Search size={16} />

                  <input
                    type="search"
                    placeholder="Rechercher un utilisateur..."
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                    aria-label="Rechercher un utilisateur"
                  />
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="users-empty">
                  <Users size={38} />

                  <h2>
                    {users.length === 0
                      ? "Aucun utilisateur"
                      : "Aucun résultat"}
                  </h2>

                  <p>
                    {users.length === 0
                      ? "Aucun compte utilisateur n'a été trouvé."
                      : "Aucun utilisateur ne correspond à votre recherche."}
                  </p>
                </div>
              ) : (
                <div className="users-table-container">
                  <table className="users-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Utilisateur</th>
                        <th>E-mail</th>
                        <th>Téléphone</th>
                        <th>Rôle</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map((user) => {
                        const role = getRole(user);
                        const isAdmin = role === "ADMIN";
                        const isLivreur = role === "LIVREUR";

                        return (
                          <tr key={user.id}>
                            <td>
                              <span className="users-id">
                                #{user.id}
                              </span>
                            </td>

                            <td>
                              <div className="users-name-cell">
                                <div className="users-avatar">
                                  <UserRound size={17} />
                                </div>

                                <strong>{getUserName(user)}</strong>
                              </div>
                            </td>

                            <td>
                              <span className="users-contact">
                                <Mail size={13} />
                                {user.email || "Non renseigné"}
                              </span>
                            </td>

                            <td>
                              <span className="users-contact">
                                <Phone size={13} />
                                {user.phone || "Non renseigné"}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`users-role ${
                                  isAdmin
                                    ? "admin"
                                    : isLivreur
                                      ? "livreur"
                                      : "client"
                                }`}
                              >
                                {isAdmin ? (
                                  <ShieldCheck size={12} />
                                ) : isLivreur ? (
                                  <Truck size={12} />
                                ) : (
                                  <UserRound size={12} />
                                )}

                                {role}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`users-status ${
                                  user.enabled === false
                                    ? "inactive"
                                    : "active"
                                }`}
                              >
                                {user.enabled === false
                                  ? "Désactivé"
                                  : "Actif"}
                              </span>
                            </td>

                            <td className="users-actions-cell">
                              <button
                                type="button"
                                className="users-action-button"
                                onClick={() => openEdit(user)}
                                disabled={savingId === user.id}
                                aria-label={`Modifier ${getUserName(user)}`}
                              >
                                <Pencil size={14} />
                                Modifier
                              </button>

                              <button
                                type="button"
                                className="users-action-button"
                                onClick={() => {
                                  setError("");
                                  setSuccess("");
                                  setUserToToggle(user);
                                }}
                                disabled={isAdmin || savingId === user.id}
                                title={
                                  isAdmin
                                    ? "Les administrateurs ne peuvent pas être désactivés"
                                    : user.enabled === false
                                      ? "Activer ce compte"
                                      : "Désactiver ce compte"
                                }
                              >
                                <Power size={14} />
                                {user.enabled === false
                                  ? "Activer"
                                  : "Désactiver"}
                              </button>

                              <button
                                type="button"
                                className="users-delete-button"
                                onClick={() => {
                                  setError("");
                                  setSuccess("");
                                  setUserToDelete(user);
                                }}
                                disabled={
                                  isAdmin ||
                                  deletingId === user.id
                                }
                                aria-label={`Supprimer ${getUserName(user)}`}
                                title={
                                  isAdmin
                                    ? "La suppression des administrateurs est désactivée"
                                    : "Supprimer cet utilisateur"
                                }
                              >
                                <Trash2 size={14} />

                                {deletingId === user.id
                                  ? "Suppression..."
                                  : isAdmin
                                    ? "Protégé"
                                    : "Supprimer"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {/* MODALE : CONFIRMER ACTIVATION / DÉSACTIVATION */}
      {userToToggle && (
        <div
          className="users-confirm-overlay"
          onClick={() => setUserToToggle(null)}
        >
          <div
            className="users-confirm-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="users-confirm-icon">
              <Power size={21} />
            </div>

            <h2>
              {userToToggle.enabled === false
                ? "Activer ce compte ?"
                : "Désactiver ce compte ?"}
            </h2>

            <p>
              Voulez-vous vraiment{" "}
              {userToToggle.enabled === false
                ? "activer"
                : "désactiver"}{" "}
              le compte de <strong>{getUserName(userToToggle)}</strong> ?
            </p>

            <div className="users-confirm-actions">
              <button
                type="button"
                onClick={() => setUserToToggle(null)}
                disabled={savingId !== null}
              >
                Annuler
              </button>

              <button
                type="button"
                className="danger"
                onClick={handleToggleStatus}
                disabled={savingId !== null}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALE : MODIFIER UN UTILISATEUR */}
      {editingUser && (
        <div
          className="users-confirm-overlay"
          onClick={() => {
            if (savingId === null) setEditingUser(null);
          }}
        >
          <form
            className="users-confirm-modal users-edit-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSaveEdit}
          >
            <h2>Modifier l'utilisateur</h2>

            {[
              ["firstName", "Prénom", "text"],
              ["lastName", "Nom", "text"],
              ["email", "E-mail", "email"],
              ["phone", "Téléphone", "tel"],
            ].map(([name, label, type]) => (
              <label key={name} className="users-edit-field">
                <span>{label}</span>
                <input
                  type={type}
                  name={name}
                  value={editForm[name]}
                  onChange={(event) =>
                    setEditForm((previous) => ({
                      ...previous,
                      [name]: event.target.value,
                    }))
                  }
                  required={name !== "phone"}
                />
              </label>
            ))}

            <div className="users-confirm-actions">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                disabled={savingId !== null}
              >
                Annuler
              </button>

              <button
                type="submit"
                className="danger"
                disabled={savingId !== null}
              >
                {savingId !== null ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODALE DE CONFIRMATION */}
      {userToDelete && (
        <div
          className="users-confirm-overlay"
          onClick={() => {
            if (!deletingId) setUserToDelete(null);
          }}
        >
          <div
            className="users-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="users-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="users-confirm-icon">
              <Trash2 size={21} />
            </div>

            <h2 id="users-confirm-title">
              Supprimer cet utilisateur ?
            </h2>

            <p>
              Voulez-vous vraiment supprimer le compte de{" "}
              <strong>{getUserName(userToDelete)}</strong> ?
              Cette action est définitive.
            </p>

            <div className="users-confirm-actions">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={deletingId !== null}
              >
                Annuler
              </button>

              <button
                type="button"
                className="danger"
                onClick={handleDelete}
                disabled={deletingId !== null}
              >
                {deletingId !== null
                  ? "Suppression..."
                  : "Confirmer la suppression"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageUsers;
