'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ShoppingBag,
  KeyRound,
  Shuffle,
  Copy,
  Check,
  Plus,
  Trash2,
  Clock,
  TrendingUp,
  Search,
  LogOut,
} from 'lucide-react';

const PRENOMS = [
  'Lucas', 'Hugo', 'Enzo', 'Léo', 'Louis', 'Gabriel', 'Arthur', 'Jules', 'Raphaël', 'Maël',
  'Noah', 'Adam', 'Liam', 'Ethan', 'Paul', 'Nathan', 'Tom', 'Sacha', 'Théo', 'Mathis',
  'Maxime', 'Clément', 'Baptiste', 'Antoine', 'Alexandre', 'Julien', 'Nicolas', 'Romain', 'Valentin', 'Dylan',
  'Emma', 'Jade', 'Louise', 'Alice', 'Chloé', 'Lina', 'Léa', 'Manon', 'Rose', 'Anna',
  'Inès', 'Camille', 'Léna', 'Zoé', 'Juliette', 'Louna', 'Sarah', 'Eva', 'Nina', 'Romane',
  'Clara', 'Lucie', 'Océane', 'Laura', 'Pauline', 'Mathilde', 'Marine', 'Charlotte', 'Élise', 'Margaux'
];

const NOMS = [
  'Martin', 'Bernard', 'Thomas', 'Petit', 'Robert', 'Richard', 'Durand', 'Dubois', 'Moreau', 'Laurent',
  'Simon', 'Michel', 'Lefebvre', 'Leroy', 'Roux', 'David', 'Bertrand', 'Morel', 'Fournier', 'Girard',
  'Bonnet', 'Dupont', 'Lambert', 'Fontaine', 'Rousseau', 'Vincent', 'Muller', 'Lefevre', 'Faure', 'Andre',
  'Mercier', 'Blanc', 'Guerin', 'Boyer', 'Garnier', 'Chevalier', 'Francois', 'Legrand', 'Gauthier', 'Garcia',
  'Perrin', 'Robin', 'Clement', 'Morin', 'Nicolas', 'Henry', 'Roussel', 'Mathieu', 'Gautier', 'Masson'
];

type Commande = {
  id: string;
  created_at: string;
  client_ref: string;
  produit: string;
  prix_vente: number;
  cout_achat: number;
  statut: string;
};

type Identifiant = {
  id: string;
  created_at: string;
  email: string;
  mdp: string;
  telephone: string;
  statut: string;
  notes: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'commandes' | 'identifiants'>('commandes');
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [identifiants, setIdentifiants] = useState<Identifiant[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Formulaire Commande
  const [clientRef, setClientRef] = useState('');
  const [produit, setProduit] = useState('');
  const [prixVente, setPrixVente] = useState('');
  const [coutAchat, setCoutAchat] = useState('');

  // Formulaire Identifiant
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [telephone, setTelephone] = useState('');
  const [notes, setNotes] = useState('');

  // Générateur Nom/Prénom
  const [randomIdentity, setRandomIdentity] = useState({ prenom: 'Lucas', nom: 'Martin' });

  useEffect(() => {
    fetchData();
    generateRandomIdentity();
  }, []);

  const fetchData = async () => {
    const { data: cmdData } = await supabase
      .from('commandes')
      .select('*')
      .order('created_at', { ascending: false });
    if (cmdData) setCommandes(cmdData);

    const { data: idData } = await supabase
      .from('identifiants')
      .select('*')
      .order('created_at', { ascending: false });
    if (idData) setIdentifiants(idData);
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.push('/login');
    router.refresh();
  };

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const generateRandomIdentity = () => {
    const prenom = PRENOMS[Math.floor(Math.random() * PRENOMS.length)];
    const nom = NOMS[Math.floor(Math.random() * NOMS.length)];
    setRandomIdentity({ prenom, nom });
  };

  const getDelai7Jours = (createdAt: string) => {
    const creation = new Date(createdAt).getTime();
    const deadline = creation + 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    const diffJours = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));

    if (diffJours < 0)
      return {
        label: `Expiré (${Math.abs(diffJours)}j)`,
        color: 'text-red-400 bg-red-500/10 border-red-500/20',
      };
    if (diffJours === 0)
      return {
        label: "Dernier jour !",
        color: 'text-red-400 bg-red-500/10 border-red-500/20',
      };
    if (diffJours <= 2)
      return {
        label: `J-${diffJours} restants`,
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      };
    return {
      label: `J-${diffJours} restants`,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    };
  };

  // --- ACTIONS COMMANDES ---
  const addCommande = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('commandes').insert({
      client_ref: clientRef,
      produit,
      prix_vente: parseFloat(prixVente),
      cout_achat: parseFloat(coutAchat),
      statut: 'En cours',
    });
    setClientRef('');
    setProduit('');
    setPrixVente('');
    setCoutAchat('');
    fetchData();
  };

  const updateCommandeStatut = async (id: string, statut: string) => {
    await supabase.from('commandes').update({ statut }).eq('id', id);
    fetchData();
  };

  const deleteCommande = async (id: string) => {
    await supabase.from('commandes').delete().eq('id', id);
    fetchData();
  };

  // --- ACTIONS IDENTIFIANTS ---
  const addIdentifiant = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('identifiants').insert({
      email,
      mdp,
      telephone,
      notes,
      statut: 'Disponible',
    });
    setEmail('');
    setMdp('');
    setTelephone('');
    setNotes('');
    fetchData();
  };

  const updateIdentifiantStatut = async (id: string, statut: string) => {
    await supabase.from('identifiants').update({ statut }).eq('id', id);
    fetchData();
  };

  const deleteIdentifiant = async (id: string) => {
    await supabase.from('identifiants').delete().eq('id', id);
    fetchData();
  };

  // --- FILTRES & STATS ---
  const filteredCommandes = commandes.filter(
    (c) =>
      c.client_ref.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.produit.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredIdentifiants = identifiants.filter(
    (i) =>
      i.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (i.telephone && i.telephone.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (i.notes && i.notes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalVentes = commandes.reduce((acc, c) => acc + Number(c.prix_vente), 0);
  const totalMarge = commandes.reduce(
    (acc, c) => acc + (Number(c.prix_vente) - Number(c.cout_achat)),
    0
  );
  const commandesEnCours = commandes.filter((c) => c.statut === 'En cours').length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER + GÉNÉRATEUR D'IDENTITÉ RAPIDE */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
          <div>
            <h1 className="text-2xl font-bold text-white">Panel de Gestion</h1>
            <p className="text-sm text-zinc-400">
              Suivi des ventes, délais 7j et base d&apos;identifiants
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* TOOL GÉNÉRATEUR NOM / PRÉNOM */}
            <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-800 px-4 py-2.5 rounded-xl">
              <div className="text-sm">
                <span className="text-zinc-500 block text-xs">Identité aléatoire</span>
                <span className="font-semibold text-indigo-400">
                  {randomIdentity.prenom} {randomIdentity.nom}
                </span>
              </div>
              <button
                onClick={() =>
                  copyText(`${randomIdentity.prenom} ${randomIdentity.nom}`, 'rand-full')
                }
                title="Copier Prénom + Nom"
                className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition"
              >
                {copiedId === 'rand-full' ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={generateRandomIdentity}
                title="Générer un nouveau nom"
                className="p-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg transition"
              >
                <Shuffle className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleLogout}
              title="Se déconnecter"
              className="p-3 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-zinc-400 hover:text-red-400 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* KPI / STATISTIQUES */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between text-zinc-400 text-sm mb-1">
              <span>Chiffre d&apos;Affaires</span>
              <TrendingUp className="w-4 h-4 text-zinc-500" />
            </div>
            <p className="text-2xl font-bold text-white">{totalVentes.toFixed(2)} €</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between text-zinc-400 text-sm mb-1">
              <span>Marge Nette Totale</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <p className="text-2xl font-bold text-emerald-400">+{totalMarge.toFixed(2)} €</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl">
            <div className="flex items-center justify-between text-zinc-400 text-sm mb-1">
              <span>Commandes en cours</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-white">{commandesEnCours}</p>
          </div>
        </div>

        {/* NAVIGATION ONGLETS + RECHERCHE */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('commandes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition ${
                activeTab === 'commandes'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Commandes ({commandes.length})
            </button>
            <button
              onClick={() => setActiveTab('identifiants')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition ${
                activeTab === 'identifiants'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Identifiants ({identifiants.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* ONGLET 1 : COMMANDES */}
        {activeTab === 'commandes' && (
          <div className="space-y-6">
            <form
              onSubmit={addCommande}
              className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-5 gap-3"
            >
              <input
                type="text"
                placeholder="Client / Réf"
                value={clientRef}
                onChange={(e) => setClientRef(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                required
              />
              <input
                type="text"
                placeholder="Produit / Service"
                value={produit}
                onChange={(e) => setProduit(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                required
              />
              <input
                type="number"
                step="0.01"
                placeholder="Prix vente (€)"
                value={prixVente}
                onChange={(e) => setPrixVente(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                required
              />
              <input
                type="number"
                step="0.01"
                placeholder="Coût achat (€)"
                value={coutAchat}
                onChange={(e) => setCoutAchat(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                required
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg px-4 py-2 text-sm flex items-center justify-center gap-2 transition"
              >
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </form>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase">
                    <th className="p-4">Client / Réf</th>
                    <th className="p-4">Produit</th>
                    <th className="p-4">Prix / Coût</th>
                    <th className="p-4">Marge</th>
                    <th className="p-4">Délai (7j)</th>
                    <th className="p-4">Statut</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-sm">
                  {filteredCommandes.map((cmd) => {
                    const marge = Number(cmd.prix_vente) - Number(cmd.cout_achat);
                    const margePct =
                      cmd.prix_vente > 0 ? ((marge / cmd.prix_vente) * 100).toFixed(0) : 0;
                    const delai = getDelai7Jours(cmd.created_at);

                    return (
                      <tr key={cmd.id} className="hover:bg-zinc-800/30">
                        <td className="p-4 font-medium text-white">{cmd.client_ref}</td>
                        <td className="p-4 text-zinc-300">{cmd.produit}</td>
                        <td className="p-4 text-zinc-400">
                          <span className="text-white font-medium">{cmd.prix_vente}€</span> /{' '}
                          {cmd.cout_achat}€
                        </td>
                        <td className="p-4">
                          <span
                            className={`font-semibold ${
                              marge >= 0 ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {marge >= 0 ? `+${marge.toFixed(2)}€` : `${marge.toFixed(2)}€`}
                          </span>
                          <span className="text-xs text-zinc-500 ml-1">({margePct}%)</span>
                        </td>
                        <td className="p-4">
                          {cmd.statut === 'Livré' ? (
                            <span className="text-xs text-zinc-500">Terminé</span>
                          ) : (
                            <span
                              className={`text-xs px-2.5 py-1 rounded-full border font-medium ${delai.color}`}
                            >
                              {delai.label}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <select
                            value={cmd.statut}
                            onChange={(e) => updateCommandeStatut(cmd.id, e.target.value)}
                            className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                          >
                            <option value="En cours">En cours</option>
                            <option value="Livré">Livré</option>
                            <option value="Litige">Litige</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => deleteCommande(cmd.id)}
                            className="text-zinc-500 hover:text-red-400 transition p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredCommandes.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-zinc-500">
                        Aucune commande trouvée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ONGLET 2 : IDENTIFIANTS */}
        {activeTab === 'identifiants' && (
          <div className="space-y-6">
            <form
              onSubmit={addIdentifiant}
              className="bg-zinc-900 border border-zinc-800 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-5 gap-3"
            >
              <input
                type="email"
                placeholder="Adresse Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                required
              />
              <input
                type="text"
                placeholder="Mot de passe"
                value={mdp}
                onChange={(e) => setMdp(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                required
              />
              <input
                type="text"
                placeholder="Numéro de téléphone"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                placeholder="Notes (ex: lié à cmd #12)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg px-4 py-2 text-sm flex items-center justify-center gap-2 transition"
              >
                <Plus className="w-4 h-4" /> Enregistrer
              </button>
            </form>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 text-xs uppercase">
                    <th className="p-4">Email</th>
                    <th className="p-4">Mot de passe</th>
                    <th className="p-4">Téléphone</th>
                    <th className="p-4">Notes</th>
                    <th className="p-4">Statut</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-sm">
                  {filteredIdentifiants.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-800/30">
                      <td className="p-4 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <span>{item.email}</span>
                          <button
                            onClick={() => copyText(item.email, `${item.id}-email`)}
                            className="text-zinc-500 hover:text-white"
                          >
                            {copiedId === `${item.id}-email` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-zinc-300 font-mono">
                        <div className="flex items-center gap-2">
                          <span>{item.mdp}</span>
                          <button
                            onClick={() => copyText(item.mdp, `${item.id}-mdp`)}
                            className="text-zinc-500 hover:text-white"
                          >
                            {copiedId === `${item.id}-mdp` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-zinc-300">
                        {item.telephone ? (
                          <div className="flex items-center gap-2">
                            <span>{item.telephone}</span>
                            <button
                              onClick={() => copyText(item.telephone, `${item.id}-tel`)}
                              className="text-zinc-500 hover:text-white"
                            >
                              {copiedId === `${item.id}-tel` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-zinc-600">-</span>
                        )}
                      </td>
                      <td className="p-4 text-zinc-400 text-xs">{item.notes || '-'}</td>
                      <td className="p-4">
                        <select
                          value={item.statut}
                          onChange={(e) => updateIdentifiantStatut(item.id, e.target.value)}
                          className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                        >
                          <option value="Disponible">Disponible</option>
                          <option value="Utilisé">Utilisé</option>
                          <option value="Banni / HS">Banni / HS</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => deleteIdentifiant(item.id)}
                          className="text-zinc-500 hover:text-red-400 transition p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredIdentifiants.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-zinc-500">
                        Aucun identifiant trouvé.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
