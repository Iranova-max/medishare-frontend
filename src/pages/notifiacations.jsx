import { useEffect, useState } from "react";
import { D } from "../constants/design";
import Icon from "../components/icons";
import { Badge, Btn } from "../components/UI";
import { api, routes } from "../services/api";

// Icône et couleurs utilisées selon le type de notification.
const CONFIG = {
  demande: { icon:"info", color:"#38BDF8", bg:"#E0F2FE" },
  succes: { icon:"check", color:"#38BDF8", bg:"#E0F2FE" },
  info: { icon:"info", color:"#38BDF8", bg:"#E0F2FE" },
  alerte: { icon:"warning", color:"#38BDF8", bg:"#E0F2FE" },
};

const PageNotifications = ({ accent }) => {
  // Liste des notifications et états de chargement/erreur du serveur.
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Récupère les notifications au montage du composant.
  useEffect(() => {
    let cancelled = false;
    api.get(routes.notifications)
      .then(response => {
        if (!cancelled) {
          const list = response?.notifications ?? response?.data?.notifications ?? [];
          if (!Array.isArray(list)) throw new Error("La réponse de l’API ne contient pas de liste de notifications.");
          setNotifications(list);
        }
      })
      .catch(requestError => {
        if (!cancelled) setError(requestError instanceof Error ? requestError.message : "Impossible de charger les notifications.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Marque une notification individuelle comme lue puis synchronise le compteur global.
  const markRead = async (notification) => {
    if (notification.lu) return;
    try {
      await api.put(`${routes.notifications}/${notification.id}/lire`);
      setNotifications(previous => previous.map(item => item.id === notification.id ? { ...item, lu:true } : item));
      window.dispatchEvent(new Event("medishare:notifications-updated"));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Impossible de marquer la notification comme lue.");
    }
  };

  // Marque toutes les notifications comme lues et avertit les autres composants.
  const markAllRead = async () => {
    try {
      await api.put(`${routes.notifications}/lire-tout`);
      setNotifications(previous => previous.map(notification => ({ ...notification, lu:true })));
      window.dispatchEvent(new Event("medishare:notifications-updated"));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Impossible de marquer les notifications comme lues.");
    }
  };

  // Formate une date valide selon les conventions françaises.
  const formatDate = value => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? ""
      : new Intl.DateTimeFormat("fr-FR", { dateStyle:"short", timeStyle:"short" }).format(date);
  };

  // Nombre de notifications encore non lues, utilisé dans l'en-tête et le bouton.
  const unreadCount = notifications.filter(notification => !notification.lu).length;

  // Affiche les notifications, avec un style distinct pour les alertes d'urgence.
  return (
    <div>
      <div className="responsive-page-header" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <h2 style={{ margin:0, fontSize:20, fontWeight:800, color:D.slate }}>Notifications</h2>
          <p style={{ margin:"4px 0 0", fontSize:13, color:D.mid }}>{unreadCount} non lue(s)</p>
        </div>
        {unreadCount > 0 && <Btn variant="ghost" onClick={markAllRead}>Tout marquer comme lu</Btn>}
      </div>
      {error && <p role="alert" style={{ color:D.red, margin:"0 0 14px" }}>Impossible de synchroniser les notifications : {error}</p>}
      {loading && <p role="status" style={{ color:D.mid }}>Chargement des notifications…</p>}
      {!loading && !error && notifications.length === 0 && <p style={{ textAlign:"center", color:D.mid, padding:24 }}>Aucune notification.</p>}
      {notifications.map(notification => {
        const isEmergency = notification.titre?.toLocaleLowerCase("fr").includes("urgence");
        const config = isEmergency
          ? { icon:"warning", color:"#B91C1C", bg:"#FEE2E2" }
          : CONFIG[notification.type] || CONFIG.info;
        return (
          <div key={notification.id} onClick={()=>markRead(notification)} style={{ background:isEmergency?"#FFF7F7":D.white, borderRadius:10, padding:"14px 18px", marginBottom:10, display:"flex", gap:14, alignItems:"flex-start", opacity:notification.lu?0.6:1, borderLeft:`3px solid ${isEmergency?"#B91C1C":notification.lu?"transparent":accent||D.teal}`, cursor:notification.lu?"default":"pointer", boxShadow:"0 1px 3px rgba(28,43,58,0.06)" }}>
            <div style={{ width:38, height:38, borderRadius:9, background:config.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}><Icon name={config.icon} size={16} color={config.color} /></div>
            <div style={{ flex:1 }}>
              {notification.titre && <div style={{ fontSize:14, fontWeight:750, color:D.slate, marginBottom:5 }}>{notification.titre}</div>}
              {isEmergency && <div style={{ marginBottom:6 }}><Badge label="Accès d'urgence" color="#B91C1C" bg="#FEE2E2" /></div>}
              <div style={{ fontSize:13, color:D.slate, lineHeight:1.5 }}>{notification.message}</div>
              <div style={{ fontSize:11, color:D.subtle, marginTop:4 }}>{formatDate(notification.created_at)}</div>
            </div>
            {!notification.lu && <div style={{ width:8, height:8, borderRadius:"50%", background:accent||D.teal, flexShrink:0, marginTop:5 }} />}
          </div>
        );
      })}
    </div>
  );
};

export default PageNotifications;
