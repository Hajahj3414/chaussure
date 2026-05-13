import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { ShoppingCart, Check } from 'lucide-react';
import { supabase } from '../../../styles/lib/supabase';



export function AjouterVente() {

  const [formData, setFormData] = useState({
    produit: '',
    quantite: '',
    prixAchat: '',
    prixVente: '',
    client: ''
  });

  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // SUBMIT
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const { error } = await supabase
        .from('ventes')
        .insert([
          {
            produit: formData.produit,

            quantite: parseInt(formData.quantite),

            prix_achat: parseFloat(formData.prixAchat),

            prix_vente: parseFloat(formData.prixVente),

            client: formData.client || null
          }
        ]);

      if (error) {
        console.error(error);
        alert('Erreur lors de l’enregistrement');
        return;
      }

      setSuccess(true);

      setFormData({
        produit: '',
        quantite: '',
        prixAchat: '',
        prixVente: '',
        client: ''
      });

      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (err) {
      console.error(err);
      alert('Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  // HANDLE CHANGE
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // CALCULS
  const quantite = parseFloat(formData.quantite || '0');

  const prixAchat = parseFloat(formData.prixAchat || '0');

  const prixVente = parseFloat(formData.prixVente || '0');

  const totalVente = quantite * prixVente;

  const benefice = quantite * (prixVente - prixAchat);

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="font-bold text-2xl text-gray-900">
          Ajouter une vente
        </h2>

        <p className="text-gray-500 mt-1">
          Enregistrez une nouvelle transaction
        </p>
      </div>

      {/* CARD */}
      <Card>

        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart size={20} />
            Nouvelle vente
          </CardTitle>
        </CardHeader>

        <CardContent>

          {/* SUCCESS */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">

              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Check size={20} className="text-white" />
              </div>

              <div>
                <p className="font-medium text-green-900">
                  Vente enregistrée avec succès !
                </p>

                <p className="text-sm text-green-700">
                  La transaction a été ajoutée à l'historique.
                </p>
              </div>

            </div>
          )}

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* PRODUIT */}
            <div>

            

              <div>
  <label className="text-sm font-medium text-gray-700 block mb-1.5">
    Produit
  </label>

  <input
    type="text"
    name="produit"
    value={formData.produit}
    onChange={handleChange}
    required
    placeholder="Ex: Nike Air Max 90"
    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
</div>
              
               

              

            </div>

            {/* GRID */}
            <div className="grid grid-cols-3 gap-4">

              {/* QUANTITE */}
              <div>

                <label className="text-sm font-medium text-gray-700 block mb-1.5">
                  Quantité 
                </label>

                <input
                  type="number"
                  name="quantite"
                  value={formData.quantite}
                  onChange={handleChange}
                  required
                  min="1"
                  placeholder="Ex: 2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />

              </div>

              {/* PRIX ACHAT */}
              <div>

                <label className="text-sm font-medium text-gray-700 block mb-1.5">
                  Prix achat (Ar) 
                </label>

                <input
                  type="number"
                  name="prixAchat"
                  value={formData.prixAchat}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="Ex: 80"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />

              </div>

              {/* PRIX VENTE */}
              <div>

                <label className="text-sm font-medium text-gray-700 block mb-1.5">
                  Prix vente (Ar) 
                </label>

                <input
                  type="number"
                  name="prixVente"
                  value={formData.prixVente}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  placeholder="Ex: 120"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />

              </div>

            </div>

            {/* CLIENT */}
            <div>

              <label className="text-sm font-medium text-gray-700 block mb-1.5">
                Lieux de livraison
              </label>

              <input
                type="text"
                name="client"
                value={formData.client}
                onChange={handleChange}
                placeholder="Ex: Andoharanofotsy"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />

            </div>

            {/* TOTAL */}
            {totalVente > 0 && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-2">

                <div className="flex justify-between">

                  <span className="text-sm font-medium text-blue-900">
                    Total vente
                  </span>

                  <span className="font-bold text-blue-900">
                    {totalVente.toFixed(2)} Ar
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-sm font-medium text-green-900">
                    Bénéfice
                  </span>

                  <span className="font-bold text-green-700">
                    {benefice.toFixed(2)} Ar
                  </span>

                </div>

              </div>
            )}

            {/* BUTTONS */}
            <div className="flex gap-3 pt-4">

              <Button
                type="submit"
                className="flex-1"
                disabled={loading}
              >
                {loading
                  ? 'Enregistrement...'
                  : 'Enregistrer la vente'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setFormData({
                    produit: '',
                    quantite: '',
                    prixAchat: '',
                    prixVente: '',
                    client: ''
                  })
                }
              >
                Réinitialiser
              </Button>

            </div>

          </form>

        </CardContent>

      </Card>

    </div>
  );
}