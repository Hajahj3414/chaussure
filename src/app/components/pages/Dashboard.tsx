import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { TrendingUp, DollarSign, Package, Target } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { supabase } from '../../../styles/lib/supabase';

export function Dashboard() {
  const [ventes, setVentes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 📡 FETCH SUPABASE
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

  // 📅 TODAY
  const today = new Date().toISOString().split('T')[0];

  const ventesJour = ventes.filter(v =>
    v.created_at?.startsWith(today)
  );

  // 📅 MONTH
  const month = today.slice(0, 7);

  const ventesMois = ventes.filter(v =>
    v.created_at?.startsWith(month)
  );

  // 💰 TOTAL BENEFICE
  const totalBenefice = ventes.reduce(
    (acc, v) => acc + (v.benefice || 0),
    0
  );

  // 📦 PRODUIT TOP
  const produitsCount: Record<string, number> = {};

  ventes.forEach(v => {
    produitsCount[v.produit] =
      (produitsCount[v.produit] || 0) + v.quantite;
  });

  const topProduit =
    Object.entries(produitsCount).sort(
      (a, b) => b[1] - a[1]
    )[0];

  // 📈 CHART DATA (group by day)
  const chartMap: Record<string, number> = {};

  ventes.forEach(v => {
    const date = v.created_at?.slice(0, 10);
    chartMap[date] =
      (chartMap[date] || 0) + (v.total_vente || 0);
  });

  const chartData = Object.entries(chartMap).map(
    ([date, ventes]) => ({
      date,
      ventes
    })
  );

  if (loading) {
    return <div className="p-6">Chargement...</div>;
  }

  return (
    <div className="space-y-6">

      <div>
        <h2 className="font-bold text-2xl">Dashboard</h2>
        <p className="text-gray-500">Vue des ventes en temps réel</p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        <Card>
          <CardContent className="py-5">
            <DollarSign />
            <p>Ventes du jour</p>
            <h3 className="text-2xl font-bold">
              {ventesJour.reduce((a, v) => a + v.total_vente, 0)} Ar
            </h3>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-5">
            <TrendingUp />
            <p>Ventes du mois</p>
            <h3 className="text-2xl font-bold">
              {ventesMois.reduce((a, v) => a + v.total_vente, 0)} Ar
            </h3>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-5">
            <Package />
            <p>Produit le plus vendu</p>
            <h3 className="text-lg font-bold">
              {topProduit ? topProduit[0] : 'N/A'}
            </h3>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-5">
            <Target />
            <p>Bénéfice total</p>
            <h3 className="text-2xl font-bold">
              {totalBenefice} Ar
            </h3>
          </CardContent>
        </Card>
      </div>

      {/* CHART */}
      <Card>
        <CardHeader>
          <CardTitle>Évolution des ventes</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="ventes"
                  stroke="#2563eb"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* RECENT SALES */}
      <Card>
        <CardHeader>
          <CardTitle>Ventes récentes</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="space-y-3">

            {ventes
              .slice()
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime()
              )
              .slice(0, 5)
              .map((v, i) => (
                <div
                  key={i}
                  className="flex justify-between border-b py-2"
                >
                  <div>
                    <p className="font-medium">{v.produit}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(v.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className="font-bold">
                    {v.total_vente} Ar
                  </span>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}