import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import AdminRoute from './components/AdminRoute'
import PrivateLayout from './components/PrivateLayout'
import Connexion from './page/login'
import Inscription from './page/register'
import Dashboard from './page/dashboard'
import ListeDevice from './page/device/liste'
import ListeFiliale from './page/filiale/liste'
import ListeDeviceFiliale from './page/filiale/liste_device'
import DetailDevice from './page/device/detail_device'
import DeviceHub from './page/device/detail/hub'
import CpuSection from './page/device/detail/sections/CpuSection'
import RamSection from './page/device/detail/sections/RamSection'
import StorageSection from './page/device/detail/sections/StorageSection'
import NetworkSection from './page/device/detail/sections/NetworkSection'
import PeripheralsSection from './page/device/detail/sections/PeripheralsSection'
import BatterySection from './page/device/detail/sections/BatterySection'
import ListeEvent from './page/event/liste'
import ListeEventResolue from './page/event/resolue'
import DetailEvenement from './page/event/detail_active'
import DetailEvenementResolu from './page/event/detail_resolue'
import ListeImprimante from './page/imprimante/liste'
import ConfigurationCreate from './page/configuration/create'
import ConfigurationListe from './page/configuration/liste'
import ConfigurationUpdate from './page/configuration/update'
import ArchivedConfiguration from './page/configuration/archived'
import SeuilCreate from './page/seuil/create'
import SeuilListe from './page/seuil/liste'
import SeuilUpdate from './page/seuil/update'
import ArchivedSeuil from './page/seuil/archived'
import StatutListe from './page/statut/liste'
import StatutUpdate from './page/statut/update'
import DetailImprimante from './page/imprimante/detailImprimante'
import ComparaisonSingle from './page/comparaison/comparaison_single'
import ComparaisonDouble from './page/comparaison/comparaison_double'
import Comparaison from './page/comparaison/comparaison'
import ComparaisonDetail from './page/comparaison/comparaison_detail'
import ListeDeviceAlerte from './page/alerte/device/liste'
import ListeDeviceAlerteResolue from './page/alerte/device/resolue'
import ListeUtilisateur from './page/utilisateur/liste'
import ArchivedUtilisateur from './page/utilisateur/archived'
import UpdateCompte from './page/utilisateur/update'
import ListeUtilisateursEntreprise from './page/entreprise/utilisateurs'

import SynchronisationListe from './page/synchronisation/liste'
import DetailSynchronisation from './page/synchronisation/detail'
function App() {
  return (
    <main className="main-content">
      <Routes>
        {/* Routes publiques : redirigent vers /dashboard si déjà connecté */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Connexion />} />
          <Route path="/register" element={<Inscription />} />
        </Route>

        {/* Routes privées : redirigent vers /login si non connecté */}
        <Route element={<ProtectedRoute />}>
          <Route element={<PrivateLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/filiale" element={<ListeFiliale />} />
            <Route path="/filiale/:id_filiale/devices" element={<ListeDeviceFiliale />} />
            <Route path="/entreprise/utilisateurs" element={<ListeUtilisateursEntreprise />} />
            <Route path="/liste/device" element={<ListeDevice />} />
            <Route path="/device/:id" element={<DetailDevice />}>
              <Route index element={<DeviceHub />} />
              <Route path="cpu" element={<CpuSection />} />
              <Route path="ram" element={<RamSection />} />
              <Route path="stockage" element={<StorageSection />} />
              <Route path="reseau" element={<NetworkSection />} />
              <Route path="peripheriques" element={<PeripheralsSection />} />
              <Route path="batterie" element={<BatterySection />} />
              <Route path="general" element={<DeviceHub />} />
            </Route>
            <Route path="/liste/event" element={<ListeEvent />} />
            <Route path="/event/resolue/liste" element={<ListeEventResolue />} />
            <Route path="/event/resolue/:id" element={<DetailEvenementResolu />} />
            <Route path="/event/:id" element={<DetailEvenement />} />
            <Route path="/imprimantes" element={<ListeImprimante />} />
            <Route path="/imprimante/:id" element={<DetailImprimante />} />
            <Route path="/comparaison/liste" element={<Comparaison/>} />
            <Route path="/comparaison/single" element={<ComparaisonSingle />} />
            <Route path="/comparaison/double" element={<ComparaisonDouble />} />
            <Route path="/comparaison/detail/:id" element={<ComparaisonDetail />} />
            <Route path="/alerte/device" element={<ListeDeviceAlerte />} />
            <Route path="/alerte/device/resolue" element={<ListeDeviceAlerteResolue />} />
            <Route path="/profil/update" element={<UpdateCompte />} />

            {/* Réservé aux administrateurs : configuration & seuil */}
            <Route element={<AdminRoute />}>
              <Route path="/backoffice" element={<Navigate to="/liste/synchronisation" replace />} />
              <Route path="/liste/synchronisation" element={<SynchronisationListe />} />
              <Route path="/liste/synchronisation/:id" element={<DetailSynchronisation />} />
              <Route path="/creer/configuration" element={<ConfigurationCreate />} />
              <Route path="/liste/configuration" element={<ConfigurationListe />} />
              <Route path="/liste/configuration/archive" element={<ArchivedConfiguration />} />
              <Route path="/update/configuration/:id" element={<ConfigurationUpdate />} />
              <Route path="/creer/seuil" element={<SeuilCreate />} />
              <Route path="/liste/seuil" element={<SeuilListe />} />
              <Route path="/liste/seuil/archive" element={<ArchivedSeuil />} />
              <Route path="/update/seuil/:id" element={<SeuilUpdate />} />
              <Route path="/liste/statut" element={<StatutListe />} />
              <Route path="/update/statut/:id" element={<StatutUpdate />} />
              <Route path="/liste/utilisateur" element={<ListeUtilisateur />} />
              <Route path="/liste/utilisateur/archive" element={<ArchivedUtilisateur />} />
            </Route>
          </Route>
        </Route>
        
        {/* "/" et toute URL inconnue → login (la PublicRoute renverra vers /dashboard si connecté) */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </main>
  )
}

export default App
