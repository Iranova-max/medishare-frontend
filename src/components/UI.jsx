import { Children, Fragment, cloneElement, isValidElement, useState } from "react";
import { D } from "../constants/design";
import Icon from "./icons";

// Pastille générique pour afficher un statut ou une catégorie avec ses couleurs.
const Badge = ({ label, color=D.mid, bg=D.bg }) => (
  <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, color, background:bg, display:"inline-block", whiteSpace:"nowrap" }}>{label}</span>
);

// Associe chaque code de statut à son libellé et à son style visuel.
const StatusBadge = ({ s }) => {
  const m = { en_attente:{l:"En attente",c:D.skyDark,bg:D.skySoft}, accordee:{l:"Accordée",c:D.green,bg:D.greenL}, refusee:{l:"Refusée",c:D.red,bg:D.redL}, revoquee:{l:"Révoquée",c:D.mid,bg:D.bg}, expiree:{l:"Expiré",c:D.subtle,bg:D.bg}, actif:{l:"Actif",c:D.green,bg:D.greenL}, inactif:{l:"Inactif",c:D.red,bg:D.redL} };
  const x = m[s]||m.en_attente;
  return <Badge label={x.l} color={x.c} bg={x.bg} />;
};

// Applique la couleur du bouton aux icônes directes, y compris dans un Fragment.
const colorButtonIcons = (children, color) => Children.map(children, child => {
  if (!isValidElement(child)) return child;
  if (child.type === Icon) return cloneElement(child, { color });
  if (child.type === Fragment) return cloneElement(child, {}, colorButtonIcons(child.props.children, color));
  return child;
});

// Bouton partagé : variantes de couleur, taille, largeur et état de survol.
const Btn = ({ children, onClick, variant="primary", sm, full, color, disabled }) => {
  const [hovered, setHovered] = useState(false);
  const base = { border:"none", borderRadius:sm?7:9, padding:sm?"8px 13px":"11px 22px", fontSize:sm?12:13, fontWeight:750, letterSpacing:"0.01em", cursor:disabled?"not-allowed":"pointer", display:"inline-flex", alignItems:"center", gap:7, opacity:disabled?0.56:1, width:full?"100%":"auto", justifyContent:"center", flexShrink:1, transition:"transform 160ms ease, box-shadow 180ms ease, background-color 180ms ease, opacity 180ms ease", transform:hovered&&!disabled?"translateY(-2px)":"translateY(0)", outline:"none" };
  const v = { primary:{background:color||D.sky,color:"#FFF", boxShadow:hovered?"0 12px 24px rgba(14, 165, 233, 0.3)":"0 5px 12px rgba(14, 165, 233, 0.17)"}, ghost:{background:hovered?D.skySoft:"transparent",color:color||D.mid,boxShadow:`inset 0 0 0 1.5px ${hovered?D.sky:D.border}`}, danger:{background:D.red,color:"#FFF", boxShadow:hovered?"0 10px 20px rgba(220, 38, 38, 0.24)":"0 4px 10px rgba(220, 38, 38, 0.13)"}, success:{background:D.green,color:"#FFF", boxShadow:hovered?"0 10px 20px rgba(22, 163, 74, 0.24)":"0 4px 10px rgba(22, 163, 74, 0.13)"}, amber:{background:D.amber,color:"#FFF", boxShadow:hovered?"0 10px 20px rgba(217, 119, 6, 0.24)":"0 4px 10px rgba(217, 119, 6, 0.13)"}, purple:{background:D.purple,color:"#FFF", boxShadow:hovered?"0 10px 20px rgba(124, 58, 237, 0.24)":"0 4px 10px rgba(124, 58, 237, 0.13)"} };
  return <button className={`ui-btn${full?" ui-btn-full":""}`} type="button" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocus={()=>setHovered(true)} onBlur={()=>setHovered(false)} onClick={onClick} disabled={disabled} style={{...base,...v[variant], ...(disabled?{transform:"none",boxShadow:"none"}:{})}}>{colorButtonIcons(children, v[variant].color)}</button>;
};

// Champs de formulaire stylisés; les autres propriétés HTML sont transmises au champ.
const Input = ({ label, ...p }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ fontSize:12, fontWeight:700, color:D.slate, display:"block", marginBottom:5 }}>{label}</label>}
    <input {...p} className={`ui-input ${p.className||""}`} style={{ width:"100%", padding:"10px 13px", border:`1.5px solid ${D.border}`, borderRadius:8, fontSize:13, color:D.slate, background:D.white, outline:"none", boxSizing:"border-box", ...p.style }} />
  </div>
);

// Liste de sélection stylisée à partir d'options texte ou d'objets valeur/libellé.
const Select = ({ label, options, ...p }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ fontSize:12, fontWeight:700, color:D.slate, display:"block", marginBottom:5 }}>{label}</label>}
    <select {...p} className={`ui-input ${p.className||""}`} style={{ width:"100%", padding:"10px 13px", border:`1.5px solid ${D.border}`, borderRadius:8, fontSize:13, color:D.slate, background:D.white, outline:"none", boxSizing:"border-box" }}>
      {options.map(o=><option key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</option>)}
    </select>
  </div>
);

// Zone de texte multiligne partageant le style des autres champs.
const Textarea = ({ label, ...p }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ fontSize:12, fontWeight:700, color:D.slate, display:"block", marginBottom:5 }}>{label}</label>}
    <textarea {...p} className={`ui-input ${p.className||""}`} style={{ width:"100%", padding:"10px 13px", border:`1.5px solid ${D.border}`, borderRadius:8, fontSize:13, color:D.slate, resize:"vertical", minHeight:80, fontFamily:"inherit", boxSizing:"border-box" }} />
  </div>
);

// Conteneurs visuels réutilisables pour grouper le contenu d'une page.
const Card = ({ children, style }) => (
  <div className="ui-card" style={{ background:D.white, borderRadius:12, boxShadow:"0 1px 4px rgba(28,43,58,0.07)", marginBottom:18, ...style }}>{children}</div>
);
const CardTitle = ({ children, accent }) => (
  <div className="ui-card-title" style={{ fontSize:14, fontWeight:800, color:accent||D.slate, marginBottom:16, paddingBottom:12, borderBottom:`1.5px solid ${D.bg}` }}>{children}</div>
);

// Cellules de tableau avec une présentation cohérente entre les pages.
const Th = ({ c }) => <th style={{ textAlign:"left", padding:"10px 14px", fontSize:11, fontWeight:800, color:D.subtle, background:D.bg, borderBottom:`1.5px solid ${D.border}`, whiteSpace:"nowrap" }}>{c}</th>;
const Td = ({ children }) => <td style={{ padding:"13px 14px", fontSize:13, color:D.slate, borderBottom:`1px solid ${D.bg}`, verticalAlign:"middle" }}>{children}</td>;

// Carte de statistique composée d'une icône, d'une valeur et d'un libellé.
const StatCard = ({ icon, value, label, color }) => (
  <div className="ui-stat-card" style={{ background:D.white, borderRadius:12, boxShadow:"0 1px 4px rgba(28,43,58,0.07)", borderTop:`3px solid ${color}` }}>
    <div style={{ marginBottom:8 }}>{icon}</div>
    <div className="ui-stat-value" style={{ fontSize:28, fontWeight:900, color:D.slate, lineHeight:1 }}>{value}</div>
    <div style={{ fontSize:12, color:D.mid, marginTop:5 }}>{label}</div>
  </div>
);

// Message affiché lorsqu'une liste est vide, avec une action facultative.
const EmptyState = ({ icon, text, action, onAction }) => (
  <div style={{ textAlign:"center", padding:"40px 24px", color:D.subtle }}>
    <div style={{ marginBottom:10 }}><Icon name={icon || "info"} size={36} /></div>
    <div style={{ fontSize:14, fontWeight:600, color:D.mid, marginBottom:14 }}>{text}</div>
    {action && <Btn onClick={onAction}>{action}</Btn>}
  </div>
);

// Fenêtre modale conditionnelle avec en-tête fixe, bouton de fermeture et contenu libre.
const Modal = ({ open, onClose, title, children, accent, zIndex=300 }) => {
  if (!open) return null;
  return (
    <div className="ui-modal-backdrop" style={{ position:"fixed", inset:0, background:"rgba(28,43,58,0.55)", zIndex, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div className="ui-modal" style={{ background:D.white, borderRadius:14, width:"100%", maxWidth:540, maxHeight:"88vh", overflow:"auto", boxShadow:"0 20px 60px rgba(28,43,58,0.25)" }}>
        <div className="ui-modal-header" style={{ padding:"18px 24px", borderBottom:`1.5px solid ${D.bg}`, display:"flex", justifyContent:"space-between", alignItems:"center", position:"sticky", top:0, background:D.white, zIndex:1 }}>
          <div className="ui-modal-title" style={{ fontSize:15, fontWeight:800, color:accent||D.slate }}>{title}</div>
          <button className="ui-utility-button" type="button" onClick={onClose} aria-label="Fermer" style={{ background:"none", border:"none", borderRadius:6, fontSize:22, cursor:"pointer", color:D.subtle, lineHeight:1, padding:"2px 7px" }}>×</button>
        </div>
        <div className="ui-modal-body" style={{ padding:24 }}>{children}</div>
      </div>
    </div>
  );
};

// Message coloré pour informer l'utilisateur d'un succès, avertissement ou problème.
const Alert = ({ type, children }) => {
  const cfg = { info:{c:"#1D4ED8",bg:"#EFF6FF",b:"#BFDBFE"}, success:{c:D.green,bg:D.greenL,b:"#A7F3D0"}, warning:{c:"#92400E",bg:"#FEF3C7",b:"#FDE68A"}, error:{c:D.red,bg:D.redL,b:"#FECACA"} };
  const x = cfg[type]||cfg.info;
  return <div style={{ background:x.bg, border:`1px solid ${x.b}`, borderRadius:8, padding:"11px 14px", fontSize:13, color:x.c, marginBottom:14 }}>{children}</div>;
};

// Grilles de mise en page pour organiser les champs et cartes en colonnes.
const Grid2 = ({ children }) => <div className="ui-grid-2">{children}</div>;
const Grid4 = ({ children }) => <div className="ui-grid-4" style={{ marginBottom:20 }}>{children}</div>;

export { Badge, StatusBadge, Btn, Input, Select, Textarea, Card, CardTitle, Th, Td, StatCard, EmptyState, Modal, Alert, Grid2, Grid4 };