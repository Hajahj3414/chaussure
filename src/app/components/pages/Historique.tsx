import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../../../styles/lib/supabase';

export function Historique() {
  const [ventesData, setVentesData] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 7;

  // 📡 FETCH SUPABASE
  useEffect(() => {
    const fetchVentes = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from('ventes')
        .select('*')
        .order('created_at', { ascending: false }); // ✅ FIX ICI

      console.log("DATA =>", data);
      console.log("ERROR =>", error);

      if (error) {
        console.error('Erreur Supabase:', error);
      } else {
        setVentesData(data || []);
      }

      setLoading(false);
    };

    fetchVentes();
  }, []);

  // 🔍 FILTER
  const filteredData = ventesData.filter((vente) =>
    (vente.produit || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase()) ||
    (vente.client || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // 📄 PAGINATION
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedData = filteredData.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Chargement des ventes...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="font-bold text-2xl text-gray-900">
          Historique des ventes
        </h2>
        <p className="text-gray-500 mt-1">
          Consultez toutes vos transactions
        </p>
      </div>

      {/* CARD */}
      <Card>
        <CardHeader>

          {/* SEARCH + FILTER */}
          <div className="flex items-center gap-4">

            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />

              <input
                type="text"
                placeholder="Rechercher produit ou client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Filter size={20} />
              <span>Filtres</span>
            </button>

          </div>

        </CardHeader>

        <CardContent className="p-0">

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full">

              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Produit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Quantité
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Prix vente
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Total
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y">

                {paginatedData.map((vente) => (
                  <tr key={vente.id} className="hover:bg-gray-50">

                    {/* DATE */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(vente.created_at).toLocaleString('fr-FR', {
  timeZone: 'Indian/Antananarivo'
})}
</td>

                    {/* PRODUIT */}
                    <td className="px-6 py-4 text-sm font-medium text-blue-700">
                      {vente.produit}
                    </td>

                    {/* CLIENT */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {vente.client || '-'}
                    </td>

                    {/* QUANTITE */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {vente.quantite}
                    </td>

                    {/* PRIX VENTE */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {vente.prix_vente} Ar
                    </td>

                    {/* TOTAL (SQL GENERATED COLUMN) */}
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                      {vente.total_vente} Ar
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>
          </div>

          {/* PAGINATION */}
          <div className="px-6 py-4 border-t flex items-center justify-between">

            <div className="text-sm text-gray-600">
              Affichage {startIndex + 1} à{' '}
              {Math.min(startIndex + itemsPerPage, filteredData.length)} sur{' '}
              {filteredData.length}
            </div>

            <div className="flex gap-2">

              {/* PREV */}
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 border rounded-lg disabled:opacity-50"
              >
                <ChevronLeft size={18} />
              </button>

              {/* PAGES */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-lg ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'border'
                  }`}
                >
                  {page}
                </button>
              ))}

              {/* NEXT */}
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-2 border rounded-lg disabled:opacity-50"
              >
                <ChevronRight size={18} />
              </button>

            </div>

          </div>

        </CardContent>
      </Card>
    </div>
  );
}