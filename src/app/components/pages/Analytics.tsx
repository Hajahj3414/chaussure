import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { TrendingUp, Calendar, Award } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { supabase } from '../../../styles/lib/supabase';

export function Analytics() {
  const [ventes, setVentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 📡 FETCH DATA
  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from('ventes')
        .select('*');

      if (error) {
        console.error(error);
      } else {
        setVentes(data || []);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="p-6">Chargement...</div>;
  }

  // 📅 GROUP BY MONTH
  const monthMap: Record<string, number> = {};

  ventes.forEach(v => {
    const month = v.created_at?.slice(0, 7); // YYYY-MM

    monthMap[month] =
      (monthMap[month] || 0) + (v.total_vente || 0);
  });

  const monthlyData = Object.entries(monthMap).map(
    ([mois, ventes]) => ({
      mois,
      ventes
    })
  );

  // 📦 TOP PRODUCTS
  const productMap: Record<string, any> = {};

  ventes.forEach(v => {
    if (!productMap[v.produit]) {
      productMap[v.produit] = {
        produit: v.produit,
        ventes: 0,
        montant: 0
      };
    }

    productMap[v.produit].ventes += v.quantite;
    productMap[v.produit].montant += v.total_vente || 0;
  });

  const topProducts = Object.values(productMap)
    .sort((a: any, b: any) => b.ventes - a.ventes)
    .slice(0, 7);

  // 📊 CATEGORY (approximation par mot-clé)
  const categoryMap = {
    Running: 0,
    Lifestyle: 0,
    Basketball: 0,
    Training: 0,
    Autres: 0
  };

  ventes.forEach(v => {
    const p = v.produit.toLowerCase();

    if (p.includes('nike') || p.includes('running'))
      categoryMap.Running++;
    else if (p.includes('adidas') || p.includes('vans'))
      categoryMap.Lifestyle++;
    else if (p.includes('jordan') || p.includes('basket'))
      categoryMap.Basketball++;
    else if (p.includes('training'))
      categoryMap.Training++;
    else categoryMap.Autres++;
  });

  const categoryData = [
    { name: 'Running', value: categoryMap.Running, color: '#2563eb' },
    { name: 'Lifestyle', value: categoryMap.Lifestyle, color: '#10b981' },
    { name: 'Basketball', value: categoryMap.Basketball, color: '#f59e0b' },
    { name: 'Training', value: categoryMap.Training, color: '#8b5cf6' },
    { name: 'Autres', value: categoryMap.Autres, color: '#6b7280' }
  ];

  // 📊 STATS
  const totalVentes = ventes.length;

  const totalBenefice = ventes.reduce(
    (acc, v) => acc + (v.benefice || 0),
    0
  );

  const panierMoyen =
    ventes.reduce((acc, v) => acc + v.total_vente, 0) /
    (ventes.length || 1);

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="font-bold text-2xl">Analytics</h2>
        <p className="text-gray-500">
          Analyse en temps réel des ventes
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <Card>
          <CardContent className="py-5">
            <TrendingUp />
            <p>Croissance (ventes totales)</p>
            <h3 className="text-2xl font-bold">
              {totalVentes}
            </h3>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-5">
            <Calendar />
            <p>Ventes totales</p>
            <h3 className="text-2xl font-bold">
              {ventes.reduce((a, v) => a + v.quantite, 0)}
            </h3>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-5">
            <Award />
            <p>Panier moyen</p>
            <h3 className="text-2xl font-bold">
              {panierMoyen.toFixed(2)} Ar
            </h3>
          </CardContent>
        </Card>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* BAR MONTH */}
        <Card>
          <CardHeader>
            <CardTitle>Ventes par mois</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mois" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="ventes" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* PIE CATEGORY */}
        <Card>
          <CardHeader>
            <CardTitle>Répartition catégories</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* TOP PRODUCTS */}
      <Card>
        <CardHeader>
          <CardTitle>Top produits</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-4">

            {topProducts.map((p: any, index) => (
              <div key={index} className="space-y-2">

                <div className="flex justify-between">
                  <span className="font-medium">
                    {p.produit}
                  </span>

                  <span>
                    {p.ventes} ventes
                  </span>
                </div>

                <div className="h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-blue-600 rounded-full"
                    style={{
                      width: `${
                        (p.ventes /
                          topProducts[0].ventes) *
                        100
                      }%`
                    }}
                  />
                </div>

              </div>
            ))}

          </div>
        </CardContent>
      </Card>

    </div>
  );
}